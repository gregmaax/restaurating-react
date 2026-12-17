import { isValidRating } from "~/lib/rating";
import { z } from "zod";

export const SettingsSchema = z
  .object({
    name: z.optional(z.string()),
    email: z.optional(z.string().email()),
    password: z.optional(z.string().min(6)),
    newPassword: z.optional(z.string().min(6)),
  })
  .refine(
    (data) => {
      if (data.password && !data.newPassword) {
        return false;
      }

      return true;
    },
    {
      message: "Le nouveau mot de passe est requis",
      path: ["newPassword"],
    },
  )
  .refine(
    (data) => {
      if (data.newPassword && !data.password) {
        return false;
      }

      return true;
    },
    {
      message: "Le mot de passe est requis",
      path: ["password"],
    },
  );

export const LoginSchema = z.object({
  email: z.string().email({ message: "Entrez un email valide." }),
  password: z.string().min(1, { message: "Un mot de passe est requis." }),
});

export const RegisterSchema = z.object({
  email: z.string().email({ message: "Entrez un email valide." }),
  password: z
    .string()
    .min(6, { message: "Le mot de passe doit contenir au moins 6 caractères" }),
  name: z.string().min(1, { message: "Un nom d'utilisateur est requis." }),
});

export const ResetSchema = z.object({
  email: z.string().email({ message: "Entrez un email valide." }),
});

export const NewPasswordSchema = z.object({
  password: z.string().min(6, { message: "6 caractères minimum." }),
});

export const CategorySchema = z.object({
  id: z.string().optional(),
  name: z
    .string()
    .min(2, {
      message: "Le nom doit contenir au moins 2 caractères.",
    })
    .max(30, {
      message: "Le nom doit contenir 30 caractères maximum.",
    }),
  description: z
    .string()
    .max(256, {
      message: "La description doit contenir 256 caractères maximum.",
    })
    .optional(),
});

export const VisitSchema = z
  .object({
    visitedOn: z.iso.date("Indiquez une date valide.").nullable(),
    comment: z
      .string()
      .trim()
      .max(2000, "Limitez votre commentaire à 2 000 caractères."),
    rating: z
      .number()
      .refine(isValidRating, "Choisissez une note de 0 à 10 par pas de 0,1.")
      .optional(),
  })
  .refine((v) => v.rating != null || v.comment.length > 0, {
    message: "Ajoutez une note ou un commentaire.",
    path: ["comment"],
  });

export type VisitInput = z.infer<typeof VisitSchema>;

export const VisitChangeSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("create"), values: VisitSchema }),
  z.object({ action: z.literal("update"), id: z.uuid(), values: VisitSchema }),
  z.object({ action: z.literal("delete"), id: z.uuid() }),
]);
export type VisitChange = z.infer<typeof VisitChangeSchema>;

export const RestaurantSchema = z.object({
  id: z.string().optional(),
  name: z
    .string()
    .min(2, {
      message: "Le nom doit contenir au moins 2 caractères.",
    })
    .max(120, {
      message: "Le nom doit contenir 120 caractères maximum.",
    }),
  description: z
    .string()
    .max(256, {
      message: "La description doit contenir 256 caractères maximum.",
    })
    .optional(),
  address: z.string().optional(),
  city: z.string().min(1, { message: "La ville est requise" }),
  firstVisit: VisitSchema.optional(),
  categoryId: z.string().optional(),
});
