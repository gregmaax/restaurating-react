import { MapPin, Star } from "lucide-react";
import type { Restaurant } from "~/server/db/schema";
import { restaurantStats } from "./restaurant-view";

export function CollectionStats({
  restaurants,
}: {
  restaurants: Restaurant[];
}) {
  const { total, cities, average } = restaurantStats(restaurants);
  if (!total || (!cities && !average)) return null;
  return (
    <ul
      className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted-foreground sm:text-sm"
      aria-label="Résumé de vos adresses"
    >
      {cities > 0 && (
        <li className="inline-flex items-center gap-1">
          <MapPin className="size-4 text-primary" aria-hidden="true" />
          <b>{cities}</b> {cities > 1 ? "villes" : "ville"}
        </li>
      )}
      {average && (
        <li className="inline-flex items-center gap-1">
          <Star
            className="size-4 fill-[#ffda58] text-[#975e00]"
            aria-hidden="true"
          />
          <b>{average}/10</b> de moyenne
        </li>
      )}
    </ul>
  );
}
