import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { formatRating } from "~/lib/rating";
import type { Category } from "~/server/db/schema";
import type { RestaurantWithVisits } from "~/server/queries/restaurants";
import { RestaurantMotif } from "./restaurant-motif";
import { VisitLog } from "./visit-log";
import { UpdateRestaurantDialog } from "./update-restaurant-dialog";
import DeleteRestaurantDialog from "./delete-restaurant-dialog";

export function NotebookEntry({
  restaurant,
  categories,
  trigger,
}: {
  restaurant: RestaurantWithVisits;
  categories: Category[];
  trigger?: React.ReactElement;
}) {
  const { id, name, city, description, rating, categoryId } = restaurant;
  const category = categories.find((c) => c.id === categoryId);
  return (
    <VisitLog
      restaurant={restaurant}
      trigger={
        trigger ?? (
          <button className="flex w-full items-center gap-3 py-4 text-left">
            <RestaurantMotif
              restaurant={restaurant}
              className="!w-12 shrink-0"
            />
            <span className="min-w-0 flex-1">
              <span className="display-face block truncate text-lg font-bold tracking-tight">
                {name}
              </span>
              <span className="block truncate text-[13px] text-muted-foreground">
                {city}
                {description?.trim() && " · " + description}
              </span>
            </span>
            {rating == null ? (
              <span className="text-xs font-medium text-muted-foreground">
                À noter
              </span>
            ) : (
              <span className="grid size-11 shrink-0 -rotate-6 place-items-center rounded-full bg-[#ffe275] font-bold tabular-nums">
                {formatRating(rating)}
                <span className="sr-only"> sur 10</span>
              </span>
            )}
            <ChevronRight
              size={16}
              className="shrink-0 text-muted-foreground"
            />
          </button>
        )
      }
      details={
        <div className="px-5 pb-3 text-sm [overflow-wrap:anywhere]">
          {description && <p className="whitespace-pre-line">{description}</p>}
          <div className="flex items-center border-b py-2 [&>button]:size-11">
            {category && (
              <Link
                className="mr-auto py-2 font-medium text-primary"
                href={`/categories/${category.slug}`}
              >
                {category.name}
              </Link>
            )}
            <UpdateRestaurantDialog
              restaurant={restaurant}
              categories={categories}
            />
            <DeleteRestaurantDialog restaurantId={id} restaurantName={name} />
          </div>
        </div>
      }
    />
  );
}
