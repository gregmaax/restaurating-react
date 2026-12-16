"""Refresh the shared restaurant directory from Overture Places."""
import json
import os
import re
from urllib.request import urlopen

import duckdb
import psycopg


def extract():
    with urlopen("https://stac.overturemaps.org/catalog.json", timeout=30) as response:
        release = json.load(response)["latest"]
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}\.\d+", release):
        raise ValueError("Unexpected Overture release identifier")
    print(f"Reading Overture Places {release}", flush=True)
    with duckdb.connect() as db:
        db.execute("SET threads=10; SET memory_limit='1200MB'; SET s3_region='us-west-2'")
        # Bounding box enables Parquet pruning for metropolitan France and Corsica.
        return db.execute(f"""
            SELECT DISTINCT trim(names.primary) AS name,
                trim(addresses[1].locality) AS city,
                nullif(trim(addresses[1].freeform), '') AS street
            FROM read_parquet('s3://overturemaps-us-west-2/release/{release}/theme=places/type=place/*.parquet')
            WHERE bbox.xmin BETWEEN -5.3 AND 9.7 AND bbox.ymin BETWEEN 41.3 AND 51.2
              AND addresses[1].country = 'FR' AND basic_category = 'restaurant'
              AND (operating_status IS NULL OR operating_status = 'open')
              AND length(name) BETWEEN 2 AND 120 AND length(city) BETWEEN 1 AND 45
        """).fetchall()


def refresh(url, rows):
    # The form measures UTF-16 code units, including for names with emoji.
    rows = [(name, city, street) for name, city, street in rows
            if len(name.encode("utf-16-le")) <= 240 and len(city.encode("utf-16-le")) <= 90]
    if len(rows) < 100_000:
        raise ValueError(f"Unexpectedly small Overture extract ({len(rows)} rows)")
    with psycopg.connect(url) as conn, conn.cursor() as cursor:
        cursor.execute("CREATE TEMP TABLE incoming (name text, city text, street text) ON COMMIT DROP")
        with cursor.copy("COPY incoming FROM STDIN") as copy:
            for row in rows:
                copy.write_row(row)
        # Serialize refreshes. Readers keep seeing the previous snapshot until commit.
        cursor.execute("LOCK restaurant_directory IN SHARE ROW EXCLUSIVE MODE")
        cursor.execute("DELETE FROM restaurant_directory")
        cursor.execute("""
            INSERT INTO restaurant_directory (name, city, street, search_name)
            SELECT name, city, street, lower(unaccent(name)) FROM incoming
        """)
        cursor.execute("ANALYZE restaurant_directory")
    print(f"Imported {len(rows)} restaurants")


if __name__ == "__main__":
    url = os.environ.get("DATABASE_URL")
    if not url:
        raise SystemExit("Set DATABASE_URL before importing the restaurant directory")
    refresh(url, extract())
