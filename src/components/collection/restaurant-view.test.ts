import { restaurantCsv } from "./restaurant-csv";
import { describe, expect, it } from "vitest";
import type { Restaurant } from "~/server/db/schema";
import {
  restaurantCities,
  restaurantStats,
  selectRestaurants,
} from "./restaurant-view";

const restaurant = (id: string, values: Partial<Restaurant>): Restaurant => ({
  id,
  name: "Restaurant",
  address: null,
  city: "Paris",
  description: null,
  rating: null,
  categoryId: "category",
  userId: "user",
  createdAt: new Date("2026-01-01T12:00:00Z"),
  updatedAt: null,
  ...values,
});
const restaurants = [
  restaurant("cafe", {
    name: "Café Sésame",
    city: "Lyon",
    description: "Déjeuner en terrasse",
    rating: 8,
  }),
  restaurant("bistrot", {
    name: "Bistrot",
    city: "Paris",
    rating: 7.9,
    createdAt: new Date("2026-02-01T12:00:00Z"),
  }),
  restaurant("alba", { name: "Alba", city: "Lyon" }),
];
const filters = {
  search: "",
  city: "",
  sort: "recent" as const,
};

describe("Restaurant collection", () => {
  it("combines accent-insensitive search, city and rating filters", () => {
    expect(
      selectRestaurants(restaurants, {
        ...filters,
        search: "  SESAME ",
        city: "Lyon",
      }).favorites.map((item) => item.id),
    ).toEqual(["cafe"]);
    expect(
      selectRestaurants(restaurants, {
        ...filters,
        search: "dejeuner",
        city: "Paris",
      }).all,
    ).toEqual([]);
    const lyon = selectRestaurants(restaurants, { ...filters, city: "Lyon" });
    expect(lyon.all).toHaveLength(2);
    expect(lyon.favorites.map((item) => item.id)).toEqual(["cafe"]);
    expect(lyon.unrated.map((item) => item.id)).toEqual(["alba"]);
  });

  it("groups spelling variants in the city menu, statistics and results", () => {
    const source = [
      restaurant("a", { city: " Orléans " }),
      restaurant("b", { city: "ORLEANS" }),
      restaurant("c", { city: "Lyon" }),
    ];
    expect(restaurantCities(source)).toEqual(["Lyon", "Orléans"]);
    expect(restaurantStats(source).cities).toBe(2);
    expect(
      selectRestaurants(source, { ...filters, city: "Orléans" }).all.map(
        (r) => r.id,
      ),
    ).toEqual(["a", "b"]);
  });

  it("sorts notes with unrated restaurants last without changing the source", () => {
    const sourceOrder = restaurants.map((item) => item.id);
    expect(
      selectRestaurants(restaurants, { ...filters, sort: "rating" }).all.map(
        (item) => item.id,
      ),
    ).toEqual(["cafe", "bistrot", "alba"]);
    expect(selectRestaurants(restaurants, filters).all[0]?.id).toBe("bistrot");
    expect(
      selectRestaurants(restaurants, { ...filters, sort: "name" }).all.map(
        (item) => item.id,
      ),
    ).toEqual(["alba", "bistrot", "cafe"]);
    expect(restaurants.map((item) => item.id)).toEqual(sourceOrder);
  });

  it("counts zero in the average and ranks it ahead of unrated restaurants", () => {
    const source = [
      restaurant("a", { name: "Alba" }),
      restaurant("z", { rating: 0 }),
      restaurant("b", { rating: 8.2 }),
    ];
    expect(restaurantStats(source)).toMatchObject({
      average: "4,1",
      unrated: 1,
    });
    expect(
      selectRestaurants(source, { ...filters, sort: "rating" }).all.map(
        (r) => r.id,
      ),
    ).toEqual(["b", "z", "a"]);
  });

  it("excludes missing ratings from the average and handles an empty collection", () => {
    expect(restaurantStats(restaurants)).toEqual({
      total: 3,
      favorites: 1,
      unrated: 1,
      cities: 2,
      average: "8,0",
    });
    expect(restaurantStats([])).toEqual({
      total: 0,
      favorites: 0,
      unrated: 0,
      cities: 0,
      average: null,
    });
  });
});

it("exports only notebook fields and escapes spreadsheet formulas and multiline memories", () => {
  const csv = restaurantCsv(
    [
      restaurant("private-id", {
        name: " =1+1",
        rating: 8.7,
        description: 'Un "menu";\nà partager',
      }),
    ],
    new Map([["category", { name: "À essayer" }]]),
  );
  expect(csv.split("\r\n")[1]).toBe(
    `"' =1+1";"Paris";"À essayer";"8,7";"Un ""menu"";\nà partager";"2026-01-01T12:00:00.000Z"`,
  );
});
