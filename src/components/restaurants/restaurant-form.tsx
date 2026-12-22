"use client";

import { useIsMobile } from "../hooks/use-mobile";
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
import { newVisit, VisitFields } from "./visit-fields";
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

  const mobile = useIsMobile();
  const isUpdating = !!restaurant;

  //form definition
  const form = useForm<z.infer<typeof RestaurantSchema>>({
    resolver: zodResolver(RestaurantSchema),
    defaultValues: {
      id: restaurant?.id ?? "",
      address: restaurant?.address ?? "",
      city: restaurant?.city ?? "",
      name: restaurant?.name ?? "",
      description: restaurant?.description ?? "",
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
                    onSelect={({ city, street }) => {
                      const options = {
                        shouldDirty: true,
                        shouldValidate: true,
                      };
                      form.setValue("city", city, options);
                      form.setValue("address", street ?? "", options);
                    }}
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
          <details
            open={
              !mobile ||
              isUpdating ||
              !!form.formState.errors.address ||
              !!form.formState.errors.description
            }
            className="space-y-3"
          >
            <summary className="cursor-pointer py-3 text-sm font-medium text-primary">
              Adresse et description
            </summary>
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Adresse{" "}
                    <span className="font-normal text-muted-foreground">
                      facultative
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      disabled={isPending}
                      placeholder="12 rue des Lilas"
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
                    Description du restaurant{" "}
                    <span className="font-normal text-muted-foreground">
                      facultatif
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="La cuisine, le quartier, la terrasse…"
                      {...field}
                      disabled={isPending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </details>{" "}
          {!isUpdating && (
            <FormField
              control={form.control}
              name="firstVisit"
              render={({ field }) => (
                <div className="space-y-4 border-t border-dashed pt-4">
                  <label className="flex items-center gap-2 text-sm font-medium">
                    <input
                      type="checkbox"
                      className="size-4 accent-primary"
                      disabled={isPending}
                      checked={!!field.value}
                      onChange={(event) =>
                        field.onChange(
                          event.target.checked ? newVisit() : undefined,
                        )
                      }
                    />
                    Ajouter ma première visite
                  </label>
                  {field.value && (
                    <>
                      <VisitFields
                        value={field.value}
                        onChange={field.onChange}
                        disabled={isPending}
                      />
                      <FormError
                        message={
                          form.formState.errors.firstVisit?.comment?.message ??
                          form.formState.errors.firstVisit?.visitedOn?.message
                        }
                      />
                    </>
                  )}
                </div>
              )}
            />
          )}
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
