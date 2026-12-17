import { canSearchRestaurant } from "~/lib/restaurant-search";
import { useEffect, useId, useState } from "react";
import type { ControllerRenderProps } from "react-hook-form";
import type { z } from "zod";
import type { RestaurantSchema } from "~/schemas";
import type { Suggestion } from "~/server/restaurant-directory";
import { FormControl, FormDescription } from "../ui/form";
import { Input } from "../ui/input";

type Props = {
  field: ControllerRenderProps<z.infer<typeof RestaurantSchema>, "name">;
  disabled: boolean;
  onSelect: (suggestion: Suggestion) => void;
};

export function RestaurantName({ field, disabled, onSelect }: Props) {
  const listId = useId();
  const [results, setResults] = useState<Suggestion[]>([]);
  const [active, setActive] = useState(-1);
  const [editing, setEditing] = useState(false);
  const query = editing && !disabled ? field.value : "";

  useEffect(() => {
    if (!canSearchRestaurant(query)) return;
    const controller = new AbortController();
    const { signal } = controller;
    async function search() {
      try {
        const response = await fetch(
          `/api/restaurants/suggestions?name=${encodeURIComponent(query.trim().toLowerCase())}`,
          { signal },
        );
        if (!response.ok) return;
        const suggestions = (await response.json()) as Suggestion[];
        if (!signal.aborted) setResults(suggestions);
      } catch {
        // Suggestions are optional. Manual entry remains available offline.
      }
    }
    const timer = setTimeout(() => void search(), 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  function reset(open = false) {
    setEditing(open);
    setResults([]);
    setActive(-1);
  }

  function select(index: number) {
    const suggestion = results[index];
    if (suggestion) {
      field.onChange(suggestion.name);
      onSelect(suggestion);
    }
    reset();
  }

  const open = editing && !disabled && results.length > 0;
  return (
    <div className="relative">
      <FormControl>
        <Input
          {...field}
          disabled={disabled}
          placeholder="Le nom de cette bonne table"
          autoComplete="off"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-activedescendant={
            open && active >= 0 ? `${listId}-${active}` : undefined
          }
          onChange={(event) => {
            reset(true);
            field.onChange(event);
          }}
          onBlur={() => {
            reset();
            field.onBlur();
          }}
          onKeyDown={(event) => {
            if (!open || event.nativeEvent.isComposing) return;
            if (event.key === "Escape") {
              event.preventDefault();
              reset();
            } else if (event.key === "Enter" && active >= 0) {
              event.preventDefault();
              select(active);
            } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              const count = results.length + 1;
              const next =
                event.key === "ArrowDown"
                  ? (active + 1) % count
                  : active <= 0
                    ? count - 1
                    : active - 1;
              setActive(next);
              document
                .getElementById(`${listId}-${next}`)
                ?.scrollIntoView({ block: "nearest" });
            }
          }}
        />
      </FormControl>
      <FormDescription className="sr-only">
        Saisissez un nom librement ou choisissez une suggestion pour remplir la
        ville et l’adresse si elle est disponible.
      </FormDescription>
      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Restaurants en France"
          className="absolute z-10 mt-1 max-h-[min(19rem,40dvh)] w-full overflow-y-auto rounded-lg border bg-popover p-1 text-sm shadow-lg"
          onMouseDown={(event) => event.preventDefault()}
        >
          {[...results, null].map((item, index) => (
            <li
              key={index}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={active === index}
              className="cursor-pointer rounded-md px-3 py-2 [overflow-wrap:anywhere] hover:bg-accent aria-selected:bg-accent aria-selected:text-accent-foreground"
              onClick={() => select(index)}
            >
              {item ? (
                <>
                  <span className="block font-medium">{item.name}</span>
                  <span className="text-muted-foreground">
                    {[item.street, item.city].filter(Boolean).join(", ")}
                  </span>
                </>
              ) : (
                <span className="font-medium text-primary">
                  Saisir « {field.value} » manuellement
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
