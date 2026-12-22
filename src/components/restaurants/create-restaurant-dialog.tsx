"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import RestaurantForm from "./restaurant-form";
import { Button } from "../ui/button";
import { EditorPanel } from "../shared/editor-panel";
import type { Category } from "~/server/db/schema";

export function CreateRestaurantDialog({
  compact = false,
  categoryId = "",
  categories,
}: {
  compact?: boolean;
  categoryId?: string;
  categories?: Category[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <EditorPanel
      open={open}
      onOpenChange={setOpen}
      title="Ajouter un restaurant"
      description="Une adresse à essayer ? Vous pourrez la noter après votre visite."
      trigger={
        <Button className={compact ? "h-12 rounded-2xl px-3" : "px-5"}>
          <Plus />
          {compact ? "Ajouter" : "Ajouter un restaurant"}
        </Button>
      }
    >
      <RestaurantForm
        onSuccess={() => setOpen(false)}
        categoryId={categoryId}
        categories={categories}
      />
    </EditorPanel>
  );
}
