import Link from "next/link";

import { getSpecificUserCategories } from "~/server/queries/categories";
import { getAllUserRestaurants } from "~/server/queries/restaurants";
import RestaurantList from "~/components/restaurants/restaurants-list";
import { CollectionStats } from "~/components/collection/collection-stats";
import { CreateRestaurantDialog } from "~/components/restaurants/create-restaurant-dialog";
import { CreateCategoryDialog } from "~/components/categories/create-category-dialog";

export const dynamic = "force-dynamic";

export default async function CategoryPage() {
  const [categories, restaurants] = await Promise.all([
    getSpecificUserCategories(),
    getAllUserRestaurants(),
  ]);
  const firstCategory = categories[0];
  const restaurantCounts = new Map<string, number>();
  for (const restaurant of restaurants) {
    restaurantCounts.set(
      restaurant.categoryId,
      (restaurantCounts.get(restaurant.categoryId) ?? 0) + 1,
    );
  }
  return (
    <>
      <section className="notebook-cover">
        <div className="space-y-4">
          <h1 className="page-title">Mes adresses</h1>
          <CollectionStats restaurants={restaurants} />
          {firstCategory ? (
            <CreateRestaurantDialog
              categoryId={firstCategory.id}
              categories={categories}
            />
          ) : (
            <>
              <p>
                Pour commencer, créez une catégorie où ranger vos restaurants.
              </p>
              <CreateCategoryDialog className="rounded-full" />
            </>
          )}
        </div>
        <div className="table-setting" aria-hidden="true">
          <span className="motif" />
          <span className="motif" />
          <span className="motif" />
        </div>
      </section>
      {categories.length > 0 && (
        <nav className="mb-3 md:hidden" aria-label="Mes catégories">
          <div className="flex gap-2 overflow-x-auto p-1">
            {categories.map((category) => {
              const count = restaurantCounts.get(category.id) ?? 0;
              return (
                <Link
                  key={category.id}
                  href={`/categories/${category.slug}`}
                  className="relative flex min-h-11 max-w-[240px] shrink-0 items-center gap-2 rounded-full border px-4 text-sm hover:border-primary hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span className="truncate">{category.name}</span>
                  <span className="text-xs tabular-nums text-muted-foreground">
                    {count}
                    <span className="sr-only">
                      {" "}
                      restaurant{count > 1 ? "s" : ""}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
      <RestaurantList restaurants={restaurants} categories={categories} />
    </>
  );
}
