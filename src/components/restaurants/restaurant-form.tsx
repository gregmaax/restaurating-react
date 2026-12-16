"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "../ui/button";
import { RestaurantName } from "./restaurant-name";
import { Input } from "../ui/input";

import type { z } from "zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "~/components/ui/form";
import { formatRating } from "~/lib/rating";
import { Textarea } from "../ui/textarea";
import { RestaurantSchema } from "~/schemas";
import {
  createRestaurant,
  updateRestaurant,
} from "~/actions/restaurant-actions";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import FormError from "../form-error";
import type { Category, Restaurant } from "~/server/db/schema";
import { useRouter } from "next/navigation";

export default function RestaurantForm({
  onSuccess,
  categoryId,
  restaurant,
  categories,
}: {
  onSuccess: (success: boolean) => void;
  categoryId: string;
  restaurant?: Restaurant;
  categories?: Category[];
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | undefined>("");
  const router = useRouter();

  const isUpdating = !!restaurant;

  //form definition
  const form = useForm<z.infer<typeof RestaurantSchema>>({
    resolver: zodResolver(RestaurantSchema),
    defaultValues: {
      id: restaurant?.id ?? "",
      city: restaurant?.city ?? "",
      name: restaurant?.name ?? "",
      description: restaurant?.description ?? "",
      rating: restaurant?.rating ?? undefined,
      categoryId: restaurant?.categoryId ?? categoryId,
    },
  });

  //passing prop up to close the dialog
  function sendSubmitSuccessUp() {
    const success = true;
    onSuccess(success);
  }

  //what happens on submit
  function onSubmit(values: z.infer<typeof RestaurantSchema>) {
    setError("");
    startTransition(async () => {
      const action = isUpdating ? updateRestaurant : createRestaurant;
      const actionName = isUpdating ? "modifié" : "ajouté";

      try {
        const result = await action(values);
        if (result.error) {
          setError(result.error);
          toast.error(result.error);
        } else if (result.success) {
          toast.success(`Votre restaurant a bien été ${actionName} !`);
          sendSubmitSuccessUp();
          if (result.redirectTo) router.replace(result.redirectTo);
        }
      } catch {
        setError("Erreur inattendue");
        toast.error("Erreur inattendue");
      }
    });
  }
  return (
    <div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="categoryId"
            render={({ field }) =>
              categories?.length ? (
                <FormItem>
                  <FormLabel>Catégorie</FormLabel>
                  <FormControl>
                    <select
                      {...field}
                      disabled={isPending}
                      className="flex h-10 w-full rounded-md border border-input bg-background py-2 pl-3 pr-10 text-sm"
                    >
                      {!isUpdating && <option value="">Sans catégorie</option>}
                      {categories
                        .filter(
                          (category) =>
                            isUpdating || category.kind !== "UNASSIGNED",
                        )
                        .map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.name}
                          </option>
                        ))}
                    </select>
                  </FormControl>
                  <FormDescription>
                    {isUpdating
                      ? "Déplacez ce restaurant vers une autre catégorie."
                      : "Vous pourrez choisir une catégorie plus tard."}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              ) : (
                <input type="hidden" {...field} />
              )
            }
          />
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nom</FormLabel>
                {isUpdating ? (
                  <FormControl>
                    <Input
                      {...field}
                      disabled={isPending}
                      placeholder="Le nom de cette bonne table"
                    />
                  </FormControl>
                ) : (
                  <RestaurantName
                    field={field}
                    disabled={isPending}
                    onCityChange={(city) =>
                      form.setValue("city", city, {
                        shouldDirty: true,
                        shouldValidate: true,
                      })
                    }
                  />
                )}
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="city"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Ville</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    disabled={isPending}
                    placeholder="Paris, Lyon, Bordeaux…"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Votre souvenir{" "}
                  <span className="font-normal text-muted-foreground">
                    facultatif
                  </span>
                </FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Le plat à reprendre, l’ambiance, la table près de la fenêtre…"
                    {...field}
                    disabled={isPending}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="rating"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center justify-between">
                  <FormLabel>
                    Votre note{" "}
                    <span className="font-normal text-muted-foreground">
                      (facultative)
                    </span>
                  </FormLabel>
                  <span className="font-bold tabular-nums text-primary">
                    {field.value == null
                      ? "À noter"
                      : `${formatRating(field.value)} / 10`}
                  </span>
                </div>
                <FormControl>
                  <input
                    {...field}
                    type="range"
                    min={0}
                    max={10}
                    step={0.1}
                    value={field.value ?? 5}
                    aria-valuetext={
                      field.value == null
                        ? "Sans note"
                        : `${formatRating(field.value)} sur 10`
                    }
                    onChange={(event) =>
                      field.onChange(event.currentTarget.valueAsNumber)
                    }
                    onClick={(event) => {
                      // Clicking the initial midpoint doesn't fire a change event.
                      if (field.value == null)
                        field.onChange(event.currentTarget.valueAsNumber);
                    }}
                    disabled={isPending}
                    className="block w-full cursor-pointer accent-primary focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </FormControl>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>0</span>
                  {field.value != null && (
                    <button
                      type="button"
                      disabled={isPending}
                      className="underline underline-offset-4"
                      onClick={() =>
                        form.setValue("rating", undefined, {
                          shouldDirty: true,
                          shouldValidate: true,
                        })
                      }
                    >
                      Retirer la note
                    </button>
                  )}
                  <span>10</span>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormError message={error} />
          <Button type="submit" disabled={isPending} variant="custom_primary">
            {isPending
              ? "Enregistrement…"
              : !isUpdating
                ? "Ajouter le restaurant"
                : "Enregistrer les modifications"}
          </Button>
        </form>
      </Form>
    </div>
  );
}
