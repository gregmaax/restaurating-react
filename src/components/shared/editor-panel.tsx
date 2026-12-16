"use client";

import type { ReactNode } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "~/components/ui/sheet";

export function EditorPanel({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: ReactNode;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent
        onEscapeKeyDown={(event) => {
          // Radix handles Escape in the capture phase, before the combobox.
          if (
            event.target instanceof Element &&
            event.target.matches('[role="combobox"][aria-expanded="true"]')
          ) {
            event.preventDefault();
          }
        }}
        className="form-panel w-full overflow-y-auto bg-white p-6 sm:max-w-[510px] sm:p-8"
      >
        <SheetHeader className="mb-5 border-b pb-5 pr-8 text-left">
          <SheetTitle className="display-face text-3xl font-bold tracking-tight text-primary [overflow-wrap:anywhere]">
            {title}
          </SheetTitle>
          <SheetDescription className="leading-relaxed">
            {description}
          </SheetDescription>
        </SheetHeader>
        {children}
      </SheetContent>
    </Sheet>
  );
}
