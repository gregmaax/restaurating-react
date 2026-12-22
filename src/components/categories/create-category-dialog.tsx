"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import CategoryForm from "./category-form";
import { Button } from "../ui/button";
import { EditorPanel } from "../shared/editor-panel";

export function CreateCategoryDialog({
  iconOnly = false,
  trigger,
  onCreated,
}: {
  iconOnly?: boolean;
  trigger?: React.ReactElement;
  onCreated?: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <EditorPanel
      open={open}
      onOpenChange={setOpen}
      title="Nouvelle catégorie"
      description="Regroupez vos restaurants par cuisine, par occasion ou simplement selon vos envies."
      trigger={
        trigger ?? (
          <Button
            variant={iconOnly ? "ghost" : "outline"}
            size={iconOnly ? "icon" : "default"}
            className={
              iconOnly
                ? "ml-auto text-primary hover:bg-sidebar-accent"
                : undefined
            }
            title={iconOnly ? "Nouvelle catégorie" : undefined}
          >
            <Plus aria-hidden="true" />
            <span className={iconOnly ? "sr-only" : undefined}>
              Nouvelle catégorie
            </span>
          </Button>
        )
      }
    >
      <CategoryForm
        onSuccess={() => {
          setOpen(false);
          onCreated?.();
        }}
      />
    </EditorPanel>
  );
}
