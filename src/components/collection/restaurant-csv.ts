import { formatRating } from "~/lib/rating";
import type { Restaurant } from "~/server/db/schema";

function cell(value: string) {
  // Keep spreadsheet applications from interpreting user input as a formula.
  const text = /^[\s\u0000-\u001f]*[=+@\-＝＋＠－]/u.test(value)
    ? "'" + value
    : value;
  return '"' + text.replaceAll('"', '""') + '"';
}

export function restaurantCsv(
  results: Restaurant[],
  categoryById: ReadonlyMap<string, { name: string }>,
) {
  const rows = results.map((restaurant) => [
    restaurant.name,
    restaurant.city,
    categoryById.get(restaurant.categoryId)?.name ?? "Sans catégorie",
    restaurant.rating == null ? "" : formatRating(restaurant.rating),
    restaurant.description ?? "",
    restaurant.createdAt.toISOString(),
  ]);
  rows.unshift([
    "Restaurant",
    "Ville",
    "Catégorie",
    "Note sur 10",
    "Souvenir",
    "Ajouté le (UTC)",
  ]);
  return (
    "\uFEFF" + rows.map((row) => row.map(cell).join(";")).join("\r\n") + "\r\n"
  );
}
