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
  if (name.length > 120 || !/[\p{L}\p{N}]{3}/u.test(name)) return [];

  // %> uses the trigram index for word similarity. Keep literal matches
  // ahead of spelling corrections, especially for short prefixes.
  const pattern = name.replace(/[!%_]/g, "!$&");
  const result = await database.execute<Suggestion>(sql`
    WITH query AS (SELECT lower(unaccent(${name})) AS term)
    SELECT name, city, street
    FROM restaurant_directory, query
    WHERE search_name LIKE '%' || lower(unaccent(${pattern})) || '%' ESCAPE '!'
       OR (length(term) >= 5 AND search_name %> term)
    ORDER BY search_name = term DESC, starts_with(search_name, term) DESC,
      strpos(search_name, term) > 0 DESC, word_similarity(term, search_name) DESC,
      length(name), name, city, street
    LIMIT 5
  `);
  return result.rows;
}
