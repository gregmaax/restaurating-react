import { useId } from "react";
import { formatRating } from "~/lib/rating";
import type { VisitInput } from "~/schemas";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Label } from "../ui/label";

export function newVisit(): VisitInput {
  return { visitedOn: new Date().toLocaleDateString("sv-SE"), comment: "" };
}

export function VisitFields({
  value,
  onChange,
  disabled,
}: {
  value: VisitInput;
  onChange: (value: VisitInput) => void;
  disabled: boolean;
}) {
  const id = useId();
  const { rating, comment, visitedOn } = value;
  return (
    <fieldset disabled={disabled} className="visit-fields min-w-0 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-1">
        <Label htmlFor={id + "date"}>Date de visite</Label>
        <Input
          id={id + "date"}
          type="date"
          className="w-auto text-[13px] md:text-[13px]"
          value={visitedOn ?? ""}
          onChange={(event) =>
            onChange({ ...value, visitedOn: event.target.value || null })
          }
        />
        {!visitedOn && (
          <p className="w-full text-right text-xs text-muted-foreground">
            Date inconnue
          </p>
        )}
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor={id + "rating"}>Votre note</Label>
          {rating != null && (
            <button
              type="button"
              className="ml-auto text-xs text-muted-foreground underline underline-offset-4"
              onClick={() => onChange({ ...value, rating: undefined })}
            >
              Retirer la note
            </button>
          )}
          <span className="text-xs font-medium tabular-nums text-primary">
            {rating == null ? "Sans note" : `${formatRating(rating)} / 10`}
          </span>
        </div>
        <div
          className="grid grid-cols-5 gap-1.5 md:hidden"
          role="group"
          aria-label="Note rapide"
        >
          {Array.from({ length: 10 }, (_, i) => i + 1).map((score) => (
            <button
              type="button"
              className="min-h-11 rounded-xl bg-secondary font-semibold text-primary aria-pressed:bg-[#ffe275] aria-pressed:text-foreground"
              key={score}
              aria-pressed={rating === score}
              onClick={() => onChange({ ...value, rating: score })}
            >
              {score}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>0</span>
          <input
            id={id + "rating"}
            type="range"
            min={0}
            max={10}
            step={0.1}
            value={rating ?? 5}
            aria-valuetext={
              rating == null ? "Sans note" : `${formatRating(rating)} sur 10`
            }
            onChange={(event) =>
              onChange({ ...value, rating: event.currentTarget.valueAsNumber })
            }
            onClick={(event) => {
              // Selecting the initial midpoint doesn't fire a change event.
              if (rating == null)
                onChange({
                  ...value,
                  rating: event.currentTarget.valueAsNumber,
                });
            }}
            style={{
              backgroundImage:
                rating == null
                  ? undefined
                  : `linear-gradient(to right, hsl(var(--primary)) ${rating * 10}%, hsl(var(--secondary)) 0)`,
            }}
            className="visit-range w-full cursor-pointer accent-primary focus-visible:ring-2 focus-visible:ring-primary"
          />
          <span>10</span>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor={id + "comment"}>Votre souvenir</Label>
        <Textarea
          id={id + "comment"}
          rows={3}
          className="text-[13px]"
          maxLength={2000}
          value={comment}
          onChange={(event) =>
            onChange({ ...value, comment: event.target.value })
          }
          placeholder="Un plat à reprendre, une bonne surprise…"
        />
      </div>
    </fieldset>
  );
}
