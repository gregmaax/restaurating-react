import Link from "next/link";
import { RestaurantMotif } from "./restaurant-motif";
import { formatRating } from "~/lib/rating";
import { MapPin } from "lucide-react";
import type { Category } from "~/server/db/schema";
import DeleteRestaurantDialog from "./delete-restaurant-dialog";
import { UpdateRestaurantDialog } from "./update-restaurant-dialog";
import { VisitEditor, VisitLog } from "./visit-log";
import type { RestaurantWithVisits } from "~/server/queries/restaurants";

export function RestaurantEntry({
  restaurant,
  categories,
  category,
}: {
  restaurant: RestaurantWithVisits;
  categories: Category[];
  category: Category | undefined;
}) {
  const { id, name, city, rating, description } = restaurant;
  return (
    <article className="entry">
      <RestaurantMotif restaurant={restaurant} />
      <h3 className="display-face">{name}</h3>
      <span className="entry-city">
        <MapPin aria-hidden="true" size={14} />
        {city}
      </span>
      <p className="entry-note">
        {description?.trim() ? description : "Aucune description"}
      </p>
      <div className="entry-meta">
        {category ? (
          <Link
            prefetch={false}
            href={`/categories/${category.slug}`}
            className="entry-category hover:underline focus-visible:underline"
          >
            {category.name}
          </Link>
        ) : (
          <span className="entry-category">Sans catégorie</span>
        )}
        <VisitLog restaurant={restaurant} />
      </div>
      <div className="entry-rating">
        {rating == null ? (
          <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium leading-5 text-muted-foreground">
            À noter
          </span>
        ) : (
          <span className="whitespace-nowrap rounded-full bg-secondary px-2.5 py-1 text-sm font-bold tabular-nums text-primary">
            <span className="sr-only">Moyenne </span>
            {formatRating(rating)}
            <span className="text-xs font-medium"> / 10</span>
          </span>
        )}
      </div>
      <div className="entry-actions">
        <VisitEditor restaurant={restaurant} />
        <UpdateRestaurantDialog
          restaurant={restaurant}
          categories={categories}
        />
        <DeleteRestaurantDialog restaurantId={id} restaurantName={name} />
      </div>
    </article>
  );
}
