"use client";
import Link from "next/link";
import { BookOpen, Bookmark } from "lucide-react";
import type { Category } from "~/server/db/schema";
import type { RestaurantWithVisits } from "~/server/queries/restaurants";
import { MobileAddMenu } from "./mobile-add-menu";
import { TablePicker } from "./table-picker";

export function MobileNav({
  categories,
  results,
  categoryId,
  categoryIndex = false,
  onCarnet,
}: {
  categories: Category[];
  results: RestaurantWithVisits[];
  categoryId?: string;
  categoryIndex?: boolean;
  onCarnet?: () => void;
}) {
  const carnet = !categoryId && !categoryIndex;
  const item =
    "flex h-12 flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground aria-[current=page]:font-bold aria-[current=page]:text-primary";
  return (
    <nav
      aria-label="Navigation principale"
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 items-center border-t bg-white px-1 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 shadow-[0_-4px_16px_#14237a08] md:hidden"
    >
      <Link
        href="/categories"
        aria-current={carnet ? "page" : undefined}
        onClick={() => {
          if (carnet) {
            onCarnet?.();
            window.scrollTo(0, 0);
          }
        }}
        className={item}
      >
        <BookOpen size={19} />
        Carnet
      </Link>
      <Link
        href="/categories?view=categories"
        aria-current={carnet ? undefined : "page"}
        className={item}
      >
        <Bookmark size={19} className={carnet ? "" : "fill-[#ffe275]"} />
        Catégories
      </Link>
      <MobileAddMenu
        categoryId={categoryId}
        categories={categoryId ? undefined : categories}
      />
      <TablePicker categories={categories} results={results} />
    </nav>
  );
}
