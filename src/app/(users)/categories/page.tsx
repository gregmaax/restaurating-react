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
  return (
    <>
      <header className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="page-title">Mes adresses</h1>
          <CollectionStats restaurants={restaurants} />
        </div>
        <div className="hidden flex-wrap gap-2 md:flex">
          <CreateRestaurantDialog categories={categories} />
          {categories.length === 0 && <CreateCategoryDialog />}
        </div>
      </header>
      <RestaurantList restaurants={restaurants} categories={categories} />
    </>
  );
}
