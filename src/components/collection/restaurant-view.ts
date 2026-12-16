import { favoriteThreshold, formatRating } from "~/lib/rating";
import type { Restaurant } from "~/server/db/schema";

export type RestaurantTab = "all" | "favorites" | "unrated";
export type RestaurantSort = "recent" | "name" | "rating";
export const normalizeSearch = (value: string) =>
  value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase("fr")
    .trim();

export function restaurantCities(restaurants: Restaurant[]) {
  const cities = new Map<string, string>();
  for (const { city } of restaurants) {
    const key = normalizeSearch(city);
    if (key && !cities.has(key)) cities.set(key, city.trim());
  }
  return [...cities.values()].sort((a, b) => a.localeCompare(b, "fr"));
}

export function selectRestaurants<T extends Restaurant>(
  restaurants: T[],
  filters: {
    search: string;
    city: string;
    tab: RestaurantTab;
    sort: RestaurantSort;
  },
) {
  const query = normalizeSearch(filters.search);
  const city = normalizeSearch(filters.city);
  return restaurants
    .filter((restaurant) => {
      const matchesSearch =
        !query ||
        normalizeSearch(
          `${restaurant.name} ${restaurant.city} ${restaurant.description ?? ""}`,
        ).includes(query);
      return (
        matchesSearch &&
        (!filters.city || normalizeSearch(restaurant.city) === city) &&
        (filters.tab !== "favorites" ||
          (restaurant.rating ?? 0) >= favoriteThreshold) &&
        (filters.tab !== "unrated" || restaurant.rating == null)
      );
    })
    .sort((a, b) => {
      if (filters.sort === "name") return a.name.localeCompare(b.name, "fr");
      if (filters.sort === "rating")
        return (
          (b.rating ?? -1) - (a.rating ?? -1) ||
          a.name.localeCompare(b.name, "fr")
        );
      return b.createdAt.getTime() - a.createdAt.getTime();
    });
}

export function restaurantStats(restaurants: Restaurant[]) {
  const rated = restaurants.filter((restaurant) => restaurant.rating != null);
  return {
    total: restaurants.length,
    favorites: restaurants.filter(
      (restaurant) => (restaurant.rating ?? 0) >= favoriteThreshold,
    ).length,
    unrated: restaurants.length - rated.length,
    cities: restaurantCities(restaurants).length,
    average: rated.length
      ? formatRating(
          rated.reduce(
            (sum, restaurant) => sum + Math.round(restaurant.rating! * 10),
            0,
          ) /
            (10 * rated.length),
        )
      : null,
  };
}
