import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import DeleteCategoryDialog from "./delete-category-dialog";
import RestaurantList from "../restaurants/restaurants-list";
import { CreateRestaurantDialog } from "../restaurants/create-restaurant-dialog";
import { getAllRestaurantsByCategoryId } from "~/server/queries/restaurants";
import { UpdateCategoryDialog } from "./update-category-dialog";
import type { Category } from "~/server/db/schema";
import { getSpecificUserCategories } from "~/server/queries/categories";
import { CollectionStats } from "../collection/collection-stats";

export default async function CategoryDetails({
  category,
}: {
  category: Category;
}) {
  const [restaurants, categories] = await Promise.all([
    getAllRestaurantsByCategoryId(category.id),
    getSpecificUserCategories(),
  ]);
  return (
    <>
      <header className="mb-3 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <Link
              href="/categories"
              aria-label="Retour à Mes adresses"
              title="Retour à Mes adresses"
              className="hidden size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-primary md:flex"
            >
              <ArrowLeft className="size-5" aria-hidden="true" />
            </Link>
            <h1 className="page-title min-w-0 text-3xl sm:text-4xl">
              {category.name}
            </h1>
            {category.kind === "ORDINARY" && (
              <div className="flex shrink-0">
                <UpdateCategoryDialog category={category} />
                <DeleteCategoryDialog categoryId={category.id} />
              </div>
            )}
          </div>
          <div className="hidden md:block">
            <CreateRestaurantDialog categoryId={category.id} />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 empty:hidden md:pl-12">
          {category.description?.trim() && (
            <p className="max-w-xl text-sm text-muted-foreground [overflow-wrap:anywhere]">
              {category.description}
            </p>
          )}
          <CollectionStats restaurants={restaurants} />
        </div>
      </header>
      <RestaurantList
        categoryId={category.id}
        restaurants={restaurants}
        categories={categories}
      />
    </>
  );
}
