import { MapPin, Star, Utensils, Heart } from "lucide-react";
import type { Restaurant } from "~/server/db/schema";
import { restaurantStats } from "./restaurant-view";

export function CollectionStats({
  restaurants,
}: {
  restaurants: Restaurant[];
}) {
  const stats = restaurantStats(restaurants);
  const items = [
    { label: "Restaurants", value: stats.total, icon: Utensils },
    { label: "Bonnes tables", value: stats.favorites, icon: Heart },
    { label: "Villes", value: stats.cities, icon: MapPin },
    {
      label: "Moyenne",
      value: stats.average ? stats.average + " / 5" : "—",
      icon: Star,
    },
  ];
  return (
    <dl className="my-6 grid grid-cols-2 gap-x-3 gap-y-4 rounded-xl bg-muted px-4 py-4 xl:grid-cols-4">
      {items.map(({ label, value, icon: Icon }) => (
        <div
          key={label}
          className="grid grid-cols-[auto_1fr] items-center gap-x-2 sm:gap-x-3"
        >
          <dt className="contents">
            <Icon
              className="row-span-2 h-4 w-4 text-primary sm:h-5 sm:w-5"
              aria-hidden="true"
            />
            <span className="text-xs text-muted-foreground">{label}</span>
          </dt>
          <dd className="text-lg font-semibold tabular-nums tracking-tight sm:text-xl">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
