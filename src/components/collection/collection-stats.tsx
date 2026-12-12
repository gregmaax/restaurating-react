import { Star } from "lucide-react";
import type { Restaurant } from "~/server/db/schema";
import { restaurantStats } from "./restaurant-view";

export function CollectionStats({
  restaurants,
}: {
  restaurants: Restaurant[];
}) {
  const { total, cities, favorites, average } = restaurantStats(restaurants);
  if (!total) return null;
  return (
    <ul
      className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted-foreground sm:text-sm"
      aria-label="Résumé du carnet"
    >
      <li>
        <b>{total}</b> restaurant{total > 1 && "s"}
      </li>
      <li>
        <b>{cities}</b> ville{cities > 1 && "s"}
      </li>
      <li title="Restaurants notés 4 ou 5 étoiles">
        <b>{favorites}</b> bonne{favorites > 1 && "s"} table
        {favorites > 1 && "s"}
      </li>
      {average && (
        <li className="inline-flex items-center gap-1">
          <Star
            aria-hidden="true"
            size={15}
            className="fill-[#ffcd26] text-[#915200]"
          />
          <b>{average}</b> de moyenne
        </li>
      )}
    </ul>
  );
}
