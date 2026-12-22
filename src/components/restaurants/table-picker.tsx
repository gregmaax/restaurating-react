"use client";
import { formatRating } from "~/lib/rating";

import { useState } from "react";
import { Dices, MapPin } from "lucide-react";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";
import { NotebookEntry } from "./notebook-entry";
import type { RestaurantWithVisits } from "~/server/queries/restaurants";
import type { Category } from "~/server/db/schema";

export function TablePicker({
  results,
  categories,
}: {
  results: RestaurantWithVisits[];
  categories?: Category[];
}) {
  const [pickedId, setPickedId] = useState<string>();
  const picked = results.find(({ id }) => id === pickedId);

  function pick() {
    const choices = results.filter(({ id }) => id !== pickedId);
    const next = choices[Math.floor(Math.random() * choices.length)];
    setPickedId(next?.id ?? results[0]?.id);
  }

  return (
    <Dialog
      open={!!picked}
      onOpenChange={(open) => (open ? pick() : setPickedId(undefined))}
    >
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          disabled={!results.length}
          className={
            categories
              ? "h-12 flex-col gap-1 px-1 text-xs text-primary"
              : "text-primary"
          }
        >
          <Dices /> {categories ? "Choisir" : "Au hasard"}
        </Button>
      </DialogTrigger>
      {picked && (
        <DialogContent className="max-h-[90dvh] max-w-[min(90vw,26rem)] overflow-y-auto [overflow-wrap:anywhere]">
          <DialogHeader>
            <DialogTitle>Où manger ?</DialogTitle>
            <DialogDescription>
              {results.length === 1
                ? "La seule adresse de votre sélection."
                : `Une suggestion parmi les ${results.length} restaurants de votre sélection.`}
            </DialogDescription>
          </DialogHeader>
          <div
            aria-live="polite"
            aria-atomic="true"
            className="space-y-2 rounded-xl bg-muted p-5"
          >
            <h3 className="text-xl font-semibold">{picked.name}</h3>
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
              {picked.city} ·{" "}
              {picked.rating == null
                ? "À noter"
                : formatRating(picked.rating) + " / 10"}
            </p>
            {picked.description && (
              <p className="whitespace-pre-line text-sm">
                {picked.description}
              </p>
            )}
          </div>
          {categories && (
            <NotebookEntry
              restaurant={picked}
              categories={categories}
              trigger={<Button variant="outline">Voir la fiche</Button>}
            />
          )}
          {results.length > 1 && (
            <Button onClick={pick}>
              <Dices /> Proposer une autre table
            </Button>
          )}
        </DialogContent>
      )}
    </Dialog>
  );
}
