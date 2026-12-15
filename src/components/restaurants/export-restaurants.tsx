"use client";

import { Download } from "lucide-react";
import { restaurantCsv } from "../collection/restaurant-csv";
import { Button } from "../ui/button";
import type { Restaurant } from "~/server/db/schema";

export function ExportRestaurants({
  results,
  categoryById,
  preview,
}: {
  results: Restaurant[];
  categoryById: ReadonlyMap<string, { name: string }>;
  preview: boolean;
}) {
  function download() {
    const file = new Blob([restaurantCsv(results, categoryById)], {
      type: "text/csv;charset=utf-8",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = preview
      ? "exemple-restaurating.csv"
      : "mes-restaurants.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={download}
      aria-label="Exporter les résultats au format CSV"
    >
      <Download /> <span className="hidden sm:inline">Exporter en</span> CSV
    </Button>
  );
}
