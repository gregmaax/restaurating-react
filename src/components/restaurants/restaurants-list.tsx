"use client";

import Link from "next/link";

import { useIsMobile } from "../hooks/use-mobile";
import {
  Sheet,
  SheetContent,
  SheetClose,
  SheetTitle,
  SheetTrigger,
} from "../ui/sheet";
import { CreateRestaurantDialog } from "./create-restaurant-dialog";
import { NotebookEntry } from "./notebook-entry";
import { favoriteThreshold } from "~/lib/rating";
import { ExportRestaurants } from "./export-restaurants";
import { TablePicker } from "./table-picker";
import { useMemo, useState } from "react";
import {
  BookOpen,
  SlidersHorizontal,
  LayoutGrid,
  List,
  Search,
  Utensils,
  X,
} from "lucide-react";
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
  categoryId,
  restaurants,
  categories,
}: {
  categoryId?: string;
  restaurants: RestaurantWithVisits[];
  categories: Category[];
}) {
  const mobile = useIsMobile();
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
  const tabsControl = (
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
  );
  const searchControl = (
    <div className="relative min-w-0 [grid-area:search]">
      <Search
        className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground"
        aria-hidden="true"
      />
      <Input
        aria-label="Rechercher un restaurant"
        title="Nom, ville ou souvenir"
        placeholder={mobile ? "Nom, ville, souvenir…" : "Rechercher…"}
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
          className="absolute right-0 top-0 grid size-11 place-items-center rounded text-muted-foreground hover:bg-muted"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
  const selects = (
    <>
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
    </>
  );
  const exportControl = (
    <>
      {visible.length > 0 && (
        <ExportRestaurants results={visible} categoryById={categoryById} />
      )}
    </>
  );
  return (
    <section aria-label="Vos restaurants" className="max-md:pb-24">
      {mobile ? (
        <>
          <div className="flex gap-2 [&>div]:flex-1">
            {searchControl}
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  aria-label="Filtres et tri"
                  className="relative size-11 shrink-0 px-0 text-primary"
                >
                  <SlidersHorizontal />
                  {(city || sort !== "recent") && (
                    <span className="absolute right-1 top-1 size-2 rounded-full bg-primary" />
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent
                side="bottom"
                aria-describedby={undefined}
                className="grid max-h-[90dvh] gap-4 overflow-auto rounded-t-3xl pb-[max(24px,env(safe-area-inset-bottom))]"
              >
                <SheetTitle>Filtres et tri</SheetTitle>
                <div className="flex flex-col gap-3 [&_select]:text-base">
                  {selects}
                </div>
                {exportControl}
                <SheetClose asChild>
                  <Button>Voir les résultats ({visible.length})</Button>
                </SheetClose>
              </SheetContent>
            </Sheet>
          </div>
          <div className="mb-2 mt-1">{tabsControl}</div>
          <nav
            aria-label="Carnet"
            className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 items-center border-t bg-white px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 shadow-[0_-4px_16px_#14237a08]"
          >
            <Link
              href="/categories"
              onClick={() => {
                if (!categoryId) {
                  resetFilters();
                  window.scrollTo(0, 0);
                }
              }}
              className="flex h-12 flex-col items-center justify-center gap-1 text-xs font-medium text-primary"
            >
              <BookOpen size={18} />
              Adresses
            </Link>
            <CreateRestaurantDialog
              compact
              categoryId={categoryId}
              categories={categoryId ? undefined : categories}
            />
            <TablePicker categories={categories} results={visible} />
          </nav>
        </>
      ) : (
        <div className="collection-controls">
          {tabsControl}
          <div className="toolbar">
            {searchControl}
            {selects}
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
            {exportControl}
            {visible.length > 1 && <TablePicker results={visible} />}
          </div>
        </div>
      )}
      <div
        className={
          filtered
            ? "mb-3 flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground"
            : "sr-only"
        }
      >
        <p role="status">
          {visible.length} restaurant{visible.length > 1 ? "s" : ""}
          {mobile && city ? ` à ${city}` : ""}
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
        <div
          className={
            mobile
              ? "divide-y"
              : view === "grid"
                ? "entries"
                : "entries compact"
          }
        >
          {visible
            .slice(0, limit)
            .map((restaurant) =>
              mobile ? (
                <NotebookEntry
                  key={restaurant.id}
                  restaurant={restaurant}
                  categories={categories}
                />
              ) : (
                <RestaurantEntry
                  key={restaurant.id}
                  restaurant={restaurant}
                  categories={categories}
                  category={categoryById.get(restaurant.categoryId)}
                />
              ),
            )}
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
