"use client";

import { useState, useTransition } from "react";
import { History, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { changeVisit } from "~/actions/restaurant-actions";
import { formatRating } from "~/lib/rating";
import { VisitSchema, type VisitChange, type VisitInput } from "~/schemas";
import type {
  RestaurantWithVisits,
  VisitEntry,
} from "~/server/queries/restaurants";
import { RestaurantMotif } from "./restaurant-motif";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "../ui/dialog";
import { Button } from "../ui/button";
import FormError from "../form-error";
import { newVisit, VisitFields } from "./visit-fields";

function focusDialog(event: Event) {
  if (event.currentTarget instanceof HTMLElement) {
    event.preventDefault();
    event.currentTarget.focus();
  }
}

function dateLabel(
  date: string | null,
  options: Intl.DateTimeFormatOptions = { dateStyle: "medium" },
) {
  return date
    ? new Date(date).toLocaleDateString("fr-FR", {
        ...options,
        timeZone: "UTC",
      })
    : "Date inconnue";
}

export function VisitEditor({
  restaurant,
  visit,
  inHistory = false,
}: {
  restaurant: RestaurantWithVisits;
  visit?: VisitEntry;
  inHistory?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {visit ? (
          <Button
            variant="ghost"
            size="icon"
            className="-mr-2 size-8 text-muted-foreground max-md:size-11 [&_svg]:size-3.5"
            aria-label={
              visit.visitedOn
                ? `Modifier la visite du ${dateLabel(visit.visitedOn)}`
                : "Modifier la visite sans date"
            }
          >
            <Pencil />
          </Button>
        ) : (
          <Button
            variant={inHistory ? "default" : "custom_secondary"}
            size="sm"
            className={
              inHistory
                ? "w-full text-[13px] max-md:h-11"
                : "gap-1.5 text-xs text-primary"
            }
          >
            <Plus />
            Ajouter une visite
          </Button>
        )}
      </DialogTrigger>
      <DialogContent
        className="max-h-[90dvh] max-w-[390px] overflow-y-auto rounded-2xl p-5 sm:rounded-2xl"
        onOpenAutoFocus={focusDialog}
      >
        <div className="flex items-center gap-3 pr-6">
          <RestaurantMotif
            restaurant={restaurant}
            className="size-12 shrink-0"
          />
          <div className="min-w-0">
            <DialogTitle className="display-face text-xl font-bold">
              {visit ? "Modifier la visite" : "Nouvelle visite"}
            </DialogTitle>
            <DialogDescription className="text-[13px] [overflow-wrap:anywhere]">
              {restaurant.name}
            </DialogDescription>
          </div>
        </div>
        <VisitForm
          visit={visit}
          restaurantId={restaurant.id}
          close={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function VisitForm({
  restaurantId,
  visit,
  close,
}: {
  restaurantId: string;
  visit?: VisitEntry;
  close: () => void;
}) {
  const [value, setValue] = useState<VisitInput>(() =>
    visit
      ? {
          visitedOn: visit.visitedOn,
          rating: visit.rating ?? undefined,
          comment: visit.comment ?? "",
        }
      : newVisit(),
  );
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();
  const [confirm, setConfirm] = useState(false);
  function save(change: VisitChange) {
    setError(undefined);
    startTransition(async () => {
      try {
        const result = await changeVisit(restaurantId, change);
        if (result.error) return setError(result.error);
        toast.success(result.success);
        close();
      } catch {
        setError("Impossible d’enregistrer la modification. Réessayez.");
      }
    });
  }
  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (confirm || pending) return;
        const parsed = VisitSchema.safeParse(value);
        if (!parsed.success) return setError(parsed.error.issues[0]?.message);
        save(
          visit
            ? { action: "update", id: visit.id, values: parsed.data }
            : { action: "create", values: parsed.data },
        );
      }}
    >
      <VisitFields
        value={value}
        onChange={setValue}
        disabled={pending || confirm}
      />
      <FormError message={error} />
      {!confirm && (
        <Button
          className="h-9 w-full text-[13px] max-md:h-11"
          disabled={pending}
          type="submit"
        >
          {pending ? "Enregistrement…" : "Enregistrer la visite"}
        </Button>
      )}
      {visit &&
        (confirm ? (
          <div className="space-y-3">
            <p className="text-sm">
              Supprimer définitivement cette visite et son commentaire ?
            </p>
            <div className="flex gap-2">
              <Button
                type="button"
                disabled={pending}
                variant="outline"
                onClick={() => setConfirm(false)}
              >
                Annuler
              </Button>
              <Button
                type="button"
                disabled={pending}
                variant="destructive"
                onClick={() => save({ action: "delete", id: visit.id })}
              >
                Supprimer
              </Button>
            </div>
          </div>
        ) : (
          <Button
            type="button"
            disabled={pending}
            variant="ghost"
            className="text-destructive"
            onClick={() => setConfirm(true)}
          >
            <Trash2 />
            Supprimer la visite
          </Button>
        ))}
    </form>
  );
}

export function VisitLog({
  restaurant,
  trigger,
  details,
}: {
  restaurant: RestaurantWithVisits;
  trigger?: React.ReactElement;
  details?: React.ReactNode;
}) {
  const { history, rating } = restaurant;
  const last = history[0];
  const count = `${history.length} visite${history.length > 1 ? "s" : ""}`;
  const date = last?.visitedOn
    ? dateLabel(last.visitedOn, { dateStyle: "short" })
    : "sans date";
  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button
            variant="link"
            size="sm"
            className="h-8 gap-1.5 px-0 text-xs text-[#196b58] [&_svg]:size-3.5"
            aria-label={`Historique de ${restaurant.name}, ${last ? `${count}, dernière visite ${date}` : "aucune visite"}`}
          >
            <History />
            {last ? `${count} · ${date}` : "Aucune visite"}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent
        className="flex max-h-[90dvh] max-w-[430px] flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:rounded-2xl"
        onOpenAutoFocus={focusDialog}
      >
        <div className="flex items-center gap-3 px-5 pb-3 pr-10 pt-5">
          <RestaurantMotif
            restaurant={restaurant}
            className="size-12 shrink-0"
          />
          <div className="min-w-0">
            <DialogTitle className="display-face line-clamp-2 text-xl font-bold [overflow-wrap:anywhere]">
              <span className="sr-only">Historique de </span>
              {restaurant.name}
            </DialogTitle>
            <DialogDescription className="mt-1 flex flex-wrap items-center gap-x-2 text-xs">
              <span className="w-full [overflow-wrap:anywhere]">
                {[restaurant.address, restaurant.city]
                  .filter(Boolean)
                  .join(", ")}
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-[#196b58]">
                <History size={14} />
                {count}
              </span>
              {(!!details || history.length > 1) && rating != null && (
                <span>Moyenne de {formatRating(rating)} / 10</span>
              )}
            </DialogDescription>
          </div>
        </div>
        <div className="min-h-0 overflow-y-auto overscroll-contain">
          {details}
          <ol className="px-5 py-1">
            {history.map((visit) => (
              <li
                key={visit.id}
                className="relative pb-3 pl-5 after:absolute after:bottom-[-1rem] after:left-1 after:top-4 after:w-px after:bg-emerald-100 last:pb-0 last:after:hidden"
              >
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-3 z-10 size-[9px] rounded-full bg-[#196b58] ring-4 ring-white"
                />
                <div className="flex items-center gap-2">
                  <span className="mr-auto text-[13px] font-semibold">
                    {visit.visitedOn ? (
                      <time dateTime={visit.visitedOn}>
                        {dateLabel(visit.visitedOn, { dateStyle: "long" })}
                      </time>
                    ) : (
                      "Visite sans date"
                    )}
                  </span>
                  {visit.rating == null ? (
                    <span className="whitespace-nowrap text-xs text-muted-foreground">
                      Sans note
                    </span>
                  ) : (
                    <span className="whitespace-nowrap rounded-full bg-secondary px-2 py-1 text-xs font-bold tabular-nums text-primary">
                      {formatRating(visit.rating)}{" "}
                      <span className="font-medium">/ 10</span>
                    </span>
                  )}
                  <VisitEditor restaurant={restaurant} visit={visit} />
                </div>
                {visit.comment && (
                  <p className="whitespace-pre-line pr-4 text-[13px] leading-5 text-muted-foreground [overflow-wrap:anywhere]">
                    {visit.comment}
                  </p>
                )}
              </li>
            ))}
          </ol>
        </div>
        <div className="p-5 pt-4">
          <VisitEditor restaurant={restaurant} inHistory />
        </div>
      </DialogContent>
    </Dialog>
  );
}
