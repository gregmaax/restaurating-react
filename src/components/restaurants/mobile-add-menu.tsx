"use client";

import { useState } from "react";
import { Bookmark, ChevronRight, Plus, Utensils } from "lucide-react";
import type { Category } from "~/server/db/schema";
import { CreateCategoryDialog } from "../categories/create-category-dialog";
import { Button } from "../ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "../ui/sheet";
import { CreateRestaurantDialog } from "./create-restaurant-dialog";

export function MobileAddMenu({
  categoryId,
  categories,
}: {
  categoryId?: string;
  categories?: Category[];
}) {
  const [open, setOpen] = useState(false);
  const closeMenu = () => setOpen(false);
  const row =
    "flex w-full items-center gap-3 py-4 text-left font-semibold hover:text-primary focus-visible:ring-2 focus-visible:ring-ring";
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button className="h-12 flex-col gap-1 rounded-2xl px-1 text-xs">
          <Plus /> Ajouter
        </Button>
      </SheetTrigger>
      <SheetContent
        side="bottom"
        aria-describedby={undefined}
        className="max-h-[90dvh] overflow-y-auto rounded-t-3xl px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-4"
      >
        <SheetTitle className="display-face mb-2 text-2xl font-bold text-primary">
          Ajouter
        </SheetTitle>
        <div className="divide-y">
          <CreateRestaurantDialog
            categoryId={categoryId}
            categories={categories}
            onCreated={closeMenu}
            trigger={
              <button
                type="button"
                className={row}
                aria-label="Ajouter un restaurant"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary text-primary">
                  <Utensils size={21} />
                </span>
                Ajouter un restaurant
                <ChevronRight
                  className="ml-auto shrink-0 text-muted-foreground"
                  size={18}
                />
              </button>
            }
          />
          <CreateCategoryDialog
            onCreated={closeMenu}
            trigger={
              <button
                type="button"
                className={row}
                aria-label="Créer une catégorie"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#ffecad]">
                  <Bookmark size={21} />
                </span>
                Créer une catégorie
                <ChevronRight
                  className="ml-auto shrink-0 text-muted-foreground"
                  size={18}
                />
              </button>
            }
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
