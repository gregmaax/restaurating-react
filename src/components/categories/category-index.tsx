import { CategoryBookmark } from "~/components/categories/category-bookmark";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Category } from "~/server/db/schema";
import type { RestaurantWithVisits } from "~/server/queries/restaurants";
import { MobileNav } from "../restaurants/mobile-nav";
import { CreateCategoryDialog } from "./create-category-dialog";

export function CategoryIndex({
  categories,
  restaurants,
}: {
  categories: Category[];
  restaurants: RestaurantWithVisits[];
}) {
  const counts = new Map<string, number>();
  for (const { categoryId } of restaurants)
    counts.set(categoryId, (counts.get(categoryId) ?? 0) + 1);
  return (
    <section className="max-md:pb-24">
      <h1 className="page-title mb-5">Mes catégories</h1>
      {categories.length ? (
        <ul className="mb-6 divide-y">
          {categories.map((category, index) => {
            const count = counts.get(category.id) ?? 0;
            return (
              <li key={category.id}>
                <Link
                  href={`/categories/${category.slug}`}
                  className="flex items-center gap-4 py-4 hover:text-primary"
                >
                  <CategoryBookmark index={index} size={27} />
                  <span className="min-w-0 flex-1">
                    <span className="display-face block text-lg font-bold tracking-tight [overflow-wrap:anywhere]">
                      {category.name}
                    </span>
                    <span className="block text-sm text-muted-foreground">
                      {count} adresse{count > 1 ? "s" : ""}
                    </span>
                  </span>
                  <ChevronRight size={18} className="text-muted-foreground" />
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mb-6 text-muted-foreground">
          Créez une catégorie pour regrouper vos adresses par cuisine ou par
          occasion.
        </p>
      )}
      <div className="hidden md:block">
        <CreateCategoryDialog />
      </div>
      <MobileNav categoryIndex categories={categories} results={restaurants} />
    </section>
  );
}
