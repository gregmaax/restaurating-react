import Link from "next/link";
import { normalizeSearch } from "../collection/restaurant-view";
import { MapPin, Star } from "lucide-react";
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
          <>
            <span className="sr-only">
              {rating} étoile{rating > 1 && "s"} sur 5
            </span>
            {[1, 2, 3, 4, 5].map((n) => (
              <Star
                key={n}
                size={16}
                aria-hidden="true"
                className={
                  n <= rating
                    ? "fill-[#ffcd26] text-[#915200]"
                    : "text-[#abb2c5]"
                }
              />
            ))}
          </>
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
