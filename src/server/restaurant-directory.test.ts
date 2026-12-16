import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { sql } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { expect, it } from "vitest";
import * as schema from "./db/schema";
import { searchDirectory } from "./restaurant-directory";

const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error("TEST_DATABASE_URL is required for directory tests");
const db = drizzle(neon(url), { schema });

it("prioritizes exact names, tolerates typos and preserves distinct addresses", async () => {
  const suffix = randomUUID().slice(0, 8);
  const name = `Églantine ${suffix}`;
  const addresses = ["1 rue A", "2 rue B"];
  const longerName = `${name} Bistro`;
  const partialName = `Chez ${name}`;
  const rows = [
    ...addresses.map((street) => ({ name, street })),
    { name: longerName, street: null },
    { name: partialName, street: null },
  ];
  await db.insert(schema.restaurantDirectory).values(
    rows.map((row) => ({
      ...row,
      city: "Lyon",
      searchName: sql`lower(unaccent(${row.name}))`,
    })),
  );
  try {
    const matches = await searchDirectory(db, `eglantine ${suffix}`);
    expect(matches.slice(0, 2)).toEqual(
      addresses.map((street) => ({ name, street, city: "Lyon" })),
    );
    expect(matches.slice(2, 4).map((match) => match.name)).toEqual([
      longerName,
      partialName,
    ]);
    expect(await searchDirectory(db, `eglantne ${suffix}`)).toContainEqual(
      matches[0],
    );
    expect(await searchDirectory(db, "  ég ")).toEqual([]);
  } finally {
    await db
      .delete(schema.restaurantDirectory)
      .where(sql`name IN (${name}, ${longerName}, ${partialName})`);
  }
});
