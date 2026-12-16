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
    <fieldset disabled={disabled} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor={id + "date"}>Date de visite</Label>
        <Input
          id={id + "date"}
          type="date"
          value={visitedOn ?? ""}
          onChange={(event) =>
            onChange({ ...value, visitedOn: event.target.value || null })
          }
        />
        {!visitedOn && (
          <p className="text-xs text-muted-foreground">Date inconnue</p>
        )}
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor={id + "rating"}>Votre note</Label>
          <span className="font-bold tabular-nums text-primary">
            {rating == null ? "Sans note" : `${formatRating(rating)} / 10`}
          </span>
        </div>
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
              onChange({ ...value, rating: event.currentTarget.valueAsNumber });
          }}
          className="block w-full cursor-pointer accent-primary focus-visible:ring-2 focus-visible:ring-primary"
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>0</span>
          {rating != null && (
            <button
              type="button"
              className="underline underline-offset-4"
              onClick={() => onChange({ ...value, rating: undefined })}
            >
              Retirer la note
            </button>
          )}
          <span>10</span>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor={id + "comment"}>Votre souvenir</Label>
        <Textarea
          id={id + "comment"}
          rows={4}
          maxLength={2000}
          value={comment}
          onChange={(event) =>
            onChange({ ...value, comment: event.target.value })
          }
          placeholder="Les plats dégustés, le service, ce que vous reprendriez…"
        />
      </div>
    </fieldset>
  );
}
