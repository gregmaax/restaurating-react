"use client";

import { favoriteThreshold } from "~/lib/rating";
import { ExportRestaurants } from "./export-restaurants";
import { TablePicker } from "./table-picker";
import { useMemo, useState } from "react";
import { LayoutGrid, List, Search, Utensils, X } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import type { RestaurantWithVisits } from "~/server/queries/restaurants";
import type { Category } from "~/server/db/schema";
import { RestaurantEntry } from "./restaurant-entry";
import {
  restaurantCities,
  selectRestaurants,
  type RestaurantSort,
  type RestaurantTab,
} from "~/components/collection/restaurant-view";

const pageSize = 24;
export default function RestaurantList({
  restaurants,
  categories,
}: {
  restaurants: RestaurantWithVisits[];
  categories: Category[];
}) {
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [tab, setTab] = useState<RestaurantTab>("all");
  const [sort, setSort] = useState<RestaurantSort>("recent");
  const [view, setView] = useState<"list" | "grid">("grid");
  const [limit, setLimit] = useState(pageSize);
  const categoryById = useMemo(
    () => new Map(categories.map((category) => [category.id, category])),
    [categories],
  );
  const cities = useMemo(() => restaurantCities(restaurants), [restaurants]);
  const results = useMemo(
    () => selectRestaurants(restaurants, { search, city, sort }),
    [restaurants, search, city, sort],
  );
  const visible = results[tab];
  const filtered = !!search || !!city || tab !== "all";
  const tabs: { value: RestaurantTab; label: string }[] = [
    { value: "all", label: "Tous" },
    { value: "favorites", label: "Bonnes tables" },
    { value: "unrated", label: "À noter" },
  ];

  const resetFilters = () => {
    setLimit(pageSize);
    setSearch("");
    setCity("");
    setTab("all");
  };
  return (
    <section aria-label="Vos restaurants">
      <div className="collection-controls">
        <div
          className="flex flex-wrap justify-between gap-x-1 border-b sm:justify-start sm:gap-7"
          role="group"
          aria-label="Filtrer par note"
        >
          {tabs.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => {
                setLimit(pageSize);
                setTab(item.value);
              }}
              title={
                item.value === "favorites"
                  ? `Note de ${favoriteThreshold}/10 ou plus`
                  : undefined
              }
              aria-pressed={tab === item.value}
              className={`flex min-h-11 shrink-0 items-center gap-1 border-b-2 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:gap-2 sm:text-sm ${tab === item.value ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
            >
              {item.label}
              <span
                className={`min-w-5 rounded-full px-1 text-center text-xs tabular-nums sm:px-2 ${tab === item.value ? "bg-[#ffecad] text-foreground" : "bg-muted"}`}
              >
                {results[item.value].length}
              </span>
            </button>
          ))}
        </div>
        <div className="toolbar">
          <div className="relative min-w-0 [grid-area:search]">
            <Search
              className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              aria-label="Rechercher un restaurant"
              title="Nom, ville ou souvenir"
              placeholder="Rechercher…"
              value={search}
              onChange={(event) => {
                setLimit(pageSize);
                setSearch(event.target.value);
              }}
              className="pl-10 pr-9"
            />
            {search && (
              <button
                type="button"
                aria-label="Effacer la recherche"
                onClick={() => {
                  setLimit(pageSize);
                  setSearch("");
                }}
                className="absolute right-2 top-2 rounded p-1.5 text-muted-foreground hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <select
            className="filter-select min-w-0 truncate pl-2 pr-7 text-xs [grid-area:city] sm:pl-3 sm:pr-10 sm:text-sm"
            aria-label="Filtrer par ville"
            value={city}
            onChange={(event) => {
              setLimit(pageSize);
              setCity(event.target.value);
            }}
          >
            <option value="">Toutes les villes</option>
            {cities.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
          <select
            aria-label="Trier les restaurants"
            className="h-11 w-full min-w-0 truncate pl-2 pr-7 text-xs [grid-area:sort] sm:w-auto sm:pl-3 sm:pr-10 sm:text-sm"
            value={sort}
            onChange={(event) => {
              setLimit(pageSize);
              setSort(event.target.value as RestaurantSort);
            }}
          >
            <option value="recent">Ajouts récents</option>
            <option value="name">Nom de A à Z</option>
            <option value="rating">Meilleures notes</option>
          </select>
          <div className="flex gap-1 rounded-lg border border-input bg-white p-1 [grid-area:view]">
            <Button
              variant={view === "list" ? "secondary" : "ghost"}
              size="icon"
              className="h-[34px] w-[34px]"
              aria-label="Vue liste"
              aria-pressed={view === "list"}
              onClick={() => setView("list")}
            >
              <List />
            </Button>
            <Button
              variant={view === "grid" ? "secondary" : "ghost"}
              size="icon"
              className="h-[34px] w-[34px]"
              aria-label="Vue cartes"
              aria-pressed={view === "grid"}
              onClick={() => setView("grid")}
            >
              <LayoutGrid />
            </Button>
          </div>
        </div>
        <div className="collection-actions flex items-center justify-end empty:hidden">
          {visible.length > 0 && (
            <ExportRestaurants results={visible} categoryById={categoryById} />
          )}
          {visible.length > 1 && <TablePicker results={visible} />}
        </div>
      </div>
      <div
        className={
          filtered
            ? "mb-3 flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground"
            : "sr-only"
        }
      >
        <p role="status">
          {visible.length} restaurant{visible.length > 1 ? "s" : ""}
          {filtered ? ` sur ${restaurants.length}` : ""}
        </p>
        {filtered && visible.length > 0 && (
          <button
            type="button"
            className="font-medium text-primary hover:underline"
            onClick={resetFilters}
          >
            Effacer les filtres
          </button>
        )}
      </div>
      {visible.length ? (
        <div className={view === "grid" ? "entries" : "entries compact"}>
          {visible.slice(0, limit).map((restaurant) => (
            <RestaurantEntry
              key={restaurant.id}
              restaurant={restaurant}
              categories={categories}
              category={categoryById.get(restaurant.categoryId)}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center rounded-2xl border border-dashed px-6 py-16 text-center">
          <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary text-primary">
            {filtered ? <Search /> : <Utensils />}
          </span>
          <h3 className="text-lg font-semibold">
            {filtered
              ? "Aucun restaurant ne correspond"
              : "Votre prochaine bonne table commence ici"}
          </h3>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            {filtered
              ? "Essayez un autre nom, une autre ville ou retirez les filtres."
              : "Ajoutez votre premier restaurant. Vous pourrez le noter et garder vos souvenirs de repas."}
          </p>
          {filtered && (
            <Button variant="outline" className="mt-5" onClick={resetFilters}>
              Réinitialiser les filtres
            </Button>
          )}
        </div>
      )}
      {visible.length > limit && (
        <div className="mt-4 text-center">
          <Button variant="outline" onClick={() => setLimit(limit + pageSize)}>
            Voir la suite ({limit} sur {visible.length})
          </Button>
        </div>
      )}
    </section>
  );
}
