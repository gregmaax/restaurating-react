import { canSearchRestaurant } from "~/lib/restaurant-search";
import { sql } from "drizzle-orm";
import type { db } from "./db";
import type { restaurantDirectory } from "./db/schema";

export type Suggestion = Omit<
  typeof restaurantDirectory.$inferSelect,
  "searchName"
>;

export async function searchDirectory(
  database: Pick<typeof db, "execute">,
  input: string,
) {
  const name = input.trim();
  if (!canSearchRestaurant(name)) return [];

  // The B-tree supplies the first five prefixes in order. A zero LIMIT
  // skips the trigram scan entirely when the prefix already fills the list.
  // In byte order, appending the highest Unicode code point bounds the prefix.
  const pattern = name.replace(/[!%_]/g, "!$&");
  const result = await database.execute<Suggestion>(sql`
    WITH query AS NOT MATERIALIZED (SELECT lower(unaccent(${name})) AS term),
    prefixes AS (
      SELECT name, city, street
      FROM restaurant_directory, query
      WHERE search_name COLLATE "C" >= term
        AND search_name COLLATE "C" < term || chr(1114111)
      ORDER BY search_name COLLATE "C", city, street, name
      LIMIT 5
    )
    SELECT name, city, street FROM prefixes
    UNION ALL
    (
      SELECT name, city, street
      FROM restaurant_directory, query
      WHERE NOT starts_with(search_name, term)
        AND (search_name LIKE '%' || lower(unaccent(${pattern})) || '%' ESCAPE '!'
          OR (length(term) >= 5 AND search_name %> term))
      ORDER BY strpos(search_name, term) > 0 DESC, word_similarity(term, search_name) DESC,
        length(name), name, city, street
      LIMIT (SELECT 5 - count(*) FROM prefixes)
    )
  `);
  return result.rows;
}
