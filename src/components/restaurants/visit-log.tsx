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
import { EditorPanel } from "../shared/editor-panel";
import { Button } from "../ui/button";
import FormError from "../form-error";
import { newVisit, VisitFields } from "./visit-fields";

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

function VisitEditor({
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
    <EditorPanel
      open={open}
      onOpenChange={setOpen}
      title={visit ? "Modifier la visite" : "Nouvelle visite"}
      description={restaurant.name}
      trigger={
        visit ? (
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Modifier la visite du ${dateLabel(visit.visitedOn)}`}
          >
            <Pencil />
          </Button>
        ) : (
          <Button
            variant={inHistory ? "default" : "link"}
            size="sm"
            className={inHistory ? "rounded-full" : "px-0 text-xs"}
          >
            <Plus />
            Ajouter une visite
          </Button>
        )
      }
    >
      <VisitForm
        visit={visit}
        restaurantId={restaurant.id}
        close={() => setOpen(false)}
      />
    </EditorPanel>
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
        <Button disabled={pending} type="submit">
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

export function VisitLog({ restaurant }: { restaurant: RestaurantWithVisits }) {
  const [open, setOpen] = useState(false);
  const { history, rating } = restaurant;
  const last = history[0];
  const count = `${history.length} visite${history.length > 1 ? "s" : ""}`;
  return (
    <div className="entry-visits">
      {last && (
        <p className="w-full text-xs text-muted-foreground">
          {last.visitedOn
            ? `Dernière visite le ${dateLabel(last.visitedOn)}`
            : "Date de visite inconnue"}
        </p>
      )}
      <VisitEditor restaurant={restaurant} />
      {last && (
        <EditorPanel
          open={open}
          onOpenChange={setOpen}
          title={restaurant.name}
          description={`${count} · ${rating == null ? "Sans note" : `Moyenne de ${formatRating(rating)} / 10`}`}
          trigger={
            <Button
              variant="link"
              size="sm"
              className="px-0 text-xs"
              aria-label={`Historique de ${restaurant.name}, ${count}`}
            >
              <History />
              {count}
            </Button>
          }
        >
          <VisitEditor restaurant={restaurant} inHistory />
          <ol>
            {history.map((visit, index) => {
              const month = visit.visitedOn?.slice(0, 7);
              const showMonth =
                index === 0 ||
                month !== history[index - 1]?.visitedOn?.slice(0, 7);
              return (
                <li key={visit.id}>
                  {showMonth && (
                    <h3 className="display-face mt-6 text-xl font-bold first-letter:uppercase">
                      {dateLabel(visit.visitedOn, {
                        month: "long",
                        year: "numeric",
                      })}
                    </h3>
                  )}
                  <div className="border-b border-dashed py-3">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="mr-auto">
                        {visit.visitedOn
                          ? dateLabel(visit.visitedOn, {
                              day: "numeric",
                              month: "long",
                            })
                          : "Visite sans date"}
                      </span>
                      <span className="font-bold tabular-nums text-primary">
                        {visit.rating == null
                          ? "Sans note"
                          : `${formatRating(visit.rating)} / 10`}
                      </span>
                      <VisitEditor restaurant={restaurant} visit={visit} />
                    </div>
                    {visit.comment && (
                      <p className="whitespace-pre-line text-sm leading-relaxed [overflow-wrap:anywhere]">
                        {visit.comment}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </EditorPanel>
      )}
    </div>
  );
}
