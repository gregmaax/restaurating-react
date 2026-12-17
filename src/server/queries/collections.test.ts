import { randomUUID } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { createCategoryModule } from "~/server/category/category";
import { db } from "~/server/db";
import { getSpecificUserCategories } from "./categories";
import {
  getAllRestaurantsByCategoryId,
  getAllUserRestaurants,
} from "./restaurants";

const currentUser = vi.hoisted(() => ({ id: "" }));
vi.mock("~/lib/auth", () => ({ currentUser: async () => currentUser }));
vi.mock("~/server/db", async () => {
  const databaseUrl = process.env.TEST_DATABASE_URL;
  if (!databaseUrl)
    throw new Error("TEST_DATABASE_URL is required for collection query tests");
  const { neon } = await import("@neondatabase/serverless");
  const { drizzle } = await import("drizzle-orm/neon-http");
  const schema = await import("~/server/db/schema");
  return { db: drizzle(neon(databaseUrl), { schema }) };
});

const categoryModule = createCategoryModule(db);

describe("Authenticated collection queries", () => {
  it("saves a first Restaurant without a Category choice and allows filing it later", async () => {
    const userId = randomUUID();
    currentUser.id = userId;
    const first = await categoryModule.createRestaurant({
      userId,
      values: {
        name: "Le Jardin",
        city: "Paris",
        address: "12 bis rue de l’Église",
        categoryId: "",
        firstVisit: { rating: 9, comment: "Le patio", visitedOn: "2026-03-01" },
      },
    });
    if (!first.ok) throw new Error("Expected Restaurant creation to succeed");
    const unassigned = first.restaurant.category;
    expect(unassigned).toMatchObject({
      kind: "UNASSIGNED",
      name: "Sans catégorie",
    });
    const target = await categoryModule.createCategory({
      userId,
      values: { name: "Terrasses" },
    });
    if (!target.ok) throw new Error("Expected Category creation to succeed");
    await expect(
      categoryModule.createRestaurant({
        userId,
        values: { name: "Le Parc", city: "Paris" },
      }),
    ).resolves.toMatchObject({
      ok: true,
      restaurant: { category: { id: unassigned.id } },
    });
    await categoryModule.updateRestaurant({
      userId,
      restaurantId: first.restaurant.id,
      values: {
        name: "Le Jardin",
        city: "Paris",
        categoryId: target.category.id,
      },
    });
    expect(await getSpecificUserCategories()).toMatchObject([
      { id: target.category.id },
      { id: unassigned.id },
    ]);
    expect(await getAllUserRestaurants()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          name: "Le Jardin",
          address: "12 bis rue de l’Église",
          rating: 9,
          categoryId: target.category.id,
        }),
        expect.objectContaining({
          name: "Le Parc",
          address: null,
          categoryId: unassigned.id,
        }),
      ]),
    );
  });

  it("lists canonical categories and restaurants belonging to the current user", async () => {
    const userId = randomUUID();
    const otherUserId = randomUUID();
    currentUser.id = userId;
    // Exercise the page lookup before writing any fixtures.
    expect(await getSpecificUserCategories()).toEqual([]);

    const owned = await categoryModule.createCategory({
      userId,
      values: { name: "À essayer" },
    });
    const other = await categoryModule.createCategory({
      userId: otherUserId,
      values: { name: "À essayer" },
    });
    if (!owned.ok || !other.ok)
      throw new Error("Expected fixture categories to be created");
    const restaurant = await categoryModule.createRestaurant({
      userId,
      values: {
        name: "Mon bistrot",
        firstVisit: { rating: 8.7, comment: "", visitedOn: "2026-03-01" },
        city: "Paris",
        categoryId: owned.category.id,
      },
    });
    const otherRestaurant = await categoryModule.createRestaurant({
      userId: otherUserId,
      values: {
        name: "Autre bistrot",
        city: "Paris",
        categoryId: other.category.id,
      },
    });
    if (!restaurant.ok || !otherRestaurant.ok)
      throw new Error("Expected fixture restaurants to be created");
    const renamed = await categoryModule.updateCategory({
      userId,
      categoryId: owned.category.id,
      values: { name: "Bonnes tables" },
    });
    if (!renamed.ok) throw new Error("Expected category rename to succeed");

    expect(await getSpecificUserCategories()).toMatchObject([
      { id: owned.category.id, slug: renamed.category.slug },
    ]);
    expect(await getAllUserRestaurants()).toMatchObject([
      { id: restaurant.restaurant.id, rating: 8.7 },
    ]);
  });

  it("keeps a private visit log and recomputes the rounded mean after each change", async () => {
    const userId = randomUUID();
    currentUser.id = userId;
    const category = await categoryModule.createCategory({
      userId,
      values: { name: "Bistrots" },
    });
    if (!category.ok) throw new Error("Expected category");
    const categoryId = category.category.id;
    const created = await categoryModule.createRestaurant({
      userId,
      values: {
        name: "Le Comptoir",
        city: "Lyon",
        categoryId,
        firstVisit: {
          rating: 8.7,
          visitedOn: "2026-03-10",
          comment: "Risotto",
        },
      },
    });
    if (!created.ok) throw new Error("Expected restaurant");
    const restaurantId = created.restaurant.id;
    const owner = { userId, restaurantId };
    await categoryModule.changeVisit({
      ...owner,
      change: {
        action: "create",
        values: { rating: 0, visitedOn: "2026-01-01", comment: "" },
      },
    });
    await categoryModule.changeVisit({
      ...owner,
      change: {
        action: "create",
        values: { visitedOn: "2026-03-11", comment: "  Tarte fine  " },
      },
    });
    const [restaurant] = await getAllRestaurantsByCategoryId(categoryId);
    expect(restaurant).toMatchObject({
      rating: 4.4,
      history: [
        { comment: "Tarte fine", rating: null },
        { comment: "Risotto", rating: 8.7 },
        { rating: 0 },
      ],
    });
    const first = restaurant?.history[1];
    const zero = restaurant?.history[2];
    if (!first || !zero) throw new Error("Expected visits");
    const remove = { action: "delete", id: first.id } as const;
    await expect(
      categoryModule.changeVisit({
        userId: randomUUID(),
        restaurantId,
        change: remove,
      }),
    ).resolves.toEqual({ ok: false, reason: "not_found" });
    await expect(
      categoryModule.changeVisit({
        ...owner,
        change: {
          action: "update",
          id: zero.id,
          values: { visitedOn: null, comment: "  " },
        },
      }),
    ).resolves.toEqual({ ok: false, reason: "validation" });
    await categoryModule.changeVisit({
      ...owner,
      change: {
        action: "update",
        id: zero.id,
        values: { visitedOn: null, comment: "Dessert" },
      },
    });
    expect(await getAllUserRestaurants()).toMatchObject([
      {
        rating: 8.7,
        history: [
          { comment: "Tarte fine" },
          { comment: "Risotto" },
          { comment: "Dessert", rating: null },
        ],
      },
    ]);
    await categoryModule.changeVisit({ ...owner, change: remove });
    expect(await getAllUserRestaurants()).toMatchObject([
      {
        rating: null,
        history: [{ comment: "Tarte fine" }, { comment: "Dessert" }],
      },
    ]);
  });
});
