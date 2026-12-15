import Link from "next/link";
import { normalizeSearch } from "../collection/restaurant-view";
import { formatRating } from "~/lib/rating";
import { MapPin } from "lucide-react";
import type { Category, Restaurant } from "~/server/db/schema";
import DeleteRestaurantDialog from "./delete-restaurant-dialog";
import { UpdateRestaurantDialog } from "./update-restaurant-dialog";

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Europe/Paris",
});

// The six decorative motifs occupy two rows in menu.webp.
const motifs = [
  /\b(trattoria|pasta|pates|spaghetti|osteria)\b/,
  /\b(cafe|croissant|brunch|coffee)\b/,
  /\b(bistrot|bistro|cave|vin|vins|bar)\b/,
  /\b(bao|dim sum|gyozas?|dumplings?)\b/,
  /\b(gateau|patisserie|tarte|dessert)\b/,
  /\b(maree|poisson|huitres|fruits de mer)\b/,
];

function motif({ name, description, id }: Restaurant) {
  const hint = normalizeSearch(name + " " + (description ?? ""));
  const match = motifs.findIndex((pattern) => pattern.test(hint));
  const index =
    match >= 0 ? match : parseInt(id.slice(0, 6), 16) % motifs.length;
  return `${(index % 3) * 50}% ${Math.floor(index / 3) * 100}%`;
}

export function RestaurantEntry({
  restaurant,
  categories,
  category,
  preview,
}: {
  restaurant: Restaurant;
  categories: Category[];
  category: Category | undefined;
  preview: boolean;
}) {
  const { id, name, city, rating, description, createdAt } = restaurant;
  return (
    <article className="entry">
      <span
        className="motif"
        aria-hidden="true"
        style={{ backgroundPosition: motif(restaurant) }}
      />
      <h3 className="display-face">{name}</h3>
      <span className="entry-city">
        <MapPin aria-hidden="true" size={14} />
        {city}
      </span>
      <p className="entry-note">
        {description?.trim() ? description : "Aucun souvenir ajouté"}
      </p>
      {!preview && category ? (
        <Link
          prefetch={false}
          href={`/categories/${category.slug}`}
          className="entry-category hover:underline focus-visible:underline"
        >
          {category.name}
        </Link>
      ) : (
        <span className="entry-category">
          {category?.name ?? "Sans catégorie"}
        </span>
      )}
      <div className="entry-rating">
        {rating == null ? (
          <span className="text-xs font-medium text-muted-foreground">
            À noter
          </span>
        ) : (
          <span className="whitespace-nowrap rounded-full bg-secondary px-2.5 py-1 text-sm font-bold tabular-nums text-primary">
            {formatRating(rating)}
            <span className="text-xs font-medium"> / 10</span>
          </span>
        )}
      </div>
      <time dateTime={createdAt.toISOString()}>
        {dateFormatter.format(createdAt)}
      </time>
      {!preview && (
        <div className="entry-actions">
          <UpdateRestaurantDialog
            restaurant={restaurant}
            categories={categories}
          />
          <DeleteRestaurantDialog restaurantId={id} restaurantName={name} />
        </div>
      )}
    </article>
  );
}
