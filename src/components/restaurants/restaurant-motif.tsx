import { normalizeSearch } from "../collection/restaurant-view";
import type { Restaurant } from "~/server/db/schema";

// The six decorative motifs occupy two rows in assiettes.webp.
const motifs = [
  /\b(tomate|pizza|trattoria|pasta|pates|spaghetti|osteria)\b/,
  /\b(citron|cafe|croissant|brunch|coffee)\b/,
  /\b(bistrot|bistro|cave|vin|vins|bar)\b/,
  /\b(homard|crabe|langouste|crustaces)\b/,
  /\b(gateau|patisserie|tarte|dessert)\b/,
  /\b(maree|poisson|huitres|fruits de mer)\b/,
];

function motif({ name, description, id }: Restaurant) {
  const hint = normalizeSearch(name + " " + (description ?? ""));
  const match = motifs.findIndex((pattern) => pattern.test(hint));
  const index =
    match >= 0 ? match : parseInt(id.slice(0, 6), 16) % motifs.length;
  return `${(index % 3) * 50}% ${Math.floor(index / 3) * 100}%`;
}

export function RestaurantMotif({
  restaurant,
  className = "",
}: {
  restaurant: Restaurant;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`motif ${className}`}
      style={{ backgroundPosition: motif(restaurant) }}
    />
  );
}
