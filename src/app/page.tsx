import Link from "next/link";
import { redirect } from "next/navigation";
import { CoverArt } from "~/components/shared/cover";
import { ArrowUpRight } from "lucide-react";
import { currentSession } from "~/lib/auth";
import { Button } from "~/components/ui/button";
import { Brand } from "~/components/shared/brand";
import RestaurantList from "~/components/restaurants/restaurants-list";
import { CollectionStats } from "~/components/collection/collection-stats";
import type { Category, Restaurant } from "~/server/db/schema";

const categoryNames = ["À partager", "Cuisine du monde", "Les incontournables"];
const categories: Category[] = categoryNames.map((name, index) => ({
  id: `example-category-${index}`,
  name,
  nameKey: name,
  slug: `example-${index}`,
  kind: "ORDINARY",
  description: null,
  createdAt: new Date("2026-01-01T12:00:00Z"),
  updatedAt: null,
  userId: "example",
}));
const examples = [
  {
    name: "La Petite Trattoria",
    city: "Paris",
    description: "Les pâtes fraîches et la grande tablée du vendredi.",
    rating: 5,
    category: 0,
  },
  {
    name: "Maison Sésame",
    city: "Lyon",
    description: "Le gâteau au citron et la terrasse au soleil.",
    rating: 4,
    category: 2,
  },
  {
    name: "Bistrot des Amis",
    city: "Bordeaux",
    description: "La cuisine du marché, tout simplement.",
    rating: 5,
    category: 2,
  },
  {
    name: "La Marée",
    city: "Paris",
    description: "Demander la table près de la fenêtre.",
    rating: null,
    category: 1,
  },
  {
    name: "Bao & compagnie",
    city: "Lyon",
    description: "Petites assiettes, grandes découvertes.",
    rating: 4,
    category: 1,
  },
  {
    name: "Café Junot",
    city: "Paris",
    description: "Le prochain brunch du dimanche.",
    rating: null,
    category: 0,
  },
];
const restaurants: Restaurant[] = examples.map(
  ({ category, ...restaurant }, index) => ({
    ...restaurant,
    id: `example-restaurant-${index}`,
    categoryId: categories[category]!.id,
    userId: "example",
    createdAt: new Date(
      `2026-01-${String(20 - index).padStart(2, "0")}T12:00:00Z`,
    ),
    updatedAt: null,
  }),
);

export default async function HomePage() {
  const session = await currentSession();
  if (session?.user) redirect("/categories");
  return (
    <div className="landing">
      <header className="mx-auto flex max-w-[1280px] items-center justify-between gap-2 px-4 py-5 sm:px-10 lg:px-14">
        <Link href="/" aria-label="Restaurating, accueil">
          <Brand />
        </Link>
        <Button
          asChild
          variant="outline"
          className="rounded-full border-primary bg-transparent px-3 text-xs text-primary sm:px-5 sm:text-sm"
        >
          <Link href="/auth/signin">Se connecter</Link>
        </Button>
      </header>
      <main>
        <section className="cover">
          <div>
            <h1 className="display-face">
              Le carnet de vos
              <br />
              bonnes tables.
            </h1>
            <p>
              Les adresses à tester, les plats à reprendre et les tables où vous
              aimez revenir.
            </p>
            <Button asChild className="h-12 rounded-full px-6 text-base">
              <Link href="/auth/signin">
                Créer mon carnet <ArrowUpRight />
              </Link>
            </Button>
          </div>
          <CoverArt />
        </section>
        <section className="sample" aria-labelledby="sample-title">
          <div className="page-content">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <h2
                id="sample-title"
                className="display-face text-3xl font-bold tracking-tight sm:text-4xl"
              >
                Un carnet d’exemple
              </h2>
              <CollectionStats restaurants={restaurants} />
            </div>
            <RestaurantList
              restaurants={restaurants}
              categories={categories}
              preview
            />
          </div>
        </section>
      </main>
    </div>
  );
}
