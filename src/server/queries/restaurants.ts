import { and, desc, eq, sql } from "drizzle-orm";
import { currentUser } from "~/lib/auth";
import { db } from "../db";
import { categories, restaurants, visits, type Visit } from "../db/schema";

export type VisitEntry = Pick<Visit, "id" | "rating" | "comment" | "visitedOn">;

async function listRestaurants(categoryId?: string) {
  const user = await currentUser();
  if (!user?.id) throw new Error("Unauthorized");

  const rows = await db
    .select({
      restaurant: restaurants,
      history: sql<VisitEntry[]>`(
        select coalesce(json_agg(json_build_object(
          'id', ${visits.id}, 'rating', ${visits.rating},
          'visitedOn', ${visits.visitedOn}, 'comment', ${visits.comment}
        ) order by ${visits.visitedOn} desc nulls last, ${visits.createdAt} desc), '[]')
        from ${visits} where ${visits.restaurantId} = ${restaurants.id}
      )`,
    })
    .from(restaurants)
    .innerJoin(categories, eq(categories.id, restaurants.categoryId))
    .where(
      and(
        eq(categories.userId, user.id),
        categoryId === undefined
          ? undefined
          : eq(restaurants.categoryId, categoryId),
      ),
    )
    .orderBy(desc(restaurants.createdAt));
  return rows.map(({ restaurant, history }) => ({ ...restaurant, history }));
}

export type RestaurantWithVisits = Awaited<
  ReturnType<typeof listRestaurants>
>[number];
export const getAllUserRestaurants = () => listRestaurants();
export const getAllRestaurantsByCategoryId = (categoryId: string) =>
  listRestaurants(categoryId);
