"use client";

import { ArrowLeft, ArrowRight, Star } from "lucide-react";
import { useState } from "react";
import styles from "./page.module.css";

const visits = [
  {
    name: "Chez Marcel",
    motif: "100% 0",
    rating: "9",
    note: "Les œufs mayo et la petite table au soleil. À refaire le dimanche !",
  },
  {
    name: "Casa Rosa",
    motif: "0 0",
    rating: "8,5",
    note: "Raviolis maison au beurre de sauge. Penser à réserver en terrasse.",
  },
  {
    name: "Café Lulu",
    motif: "50% 0",
    rating: "9,5",
    note: "Le meilleur citron givré de Paris. Garder une place pour le dessert !",
  },
];

export function SampleVisits() {
  const [index, setIndex] = useState(0);
  const visit = visits[index]!;
  function turnPage(step: number) {
    setIndex((current) => (current + step + visits.length) % visits.length);
  }
  return (
    <section className={styles.note} aria-label="Exemples de visites">
      <div aria-live="polite" aria-atomic="true">
        <div className="flex items-center gap-2">
          <span
            className={styles.plate}
            style={{ backgroundPosition: visit.motif }}
            aria-hidden="true"
          />
          <h2 className="display-face font-bold text-primary">{visit.name}</h2>
          <span className="ml-auto flex items-center gap-1 font-semibold">
            <Star size={16} fill="#ffda58" aria-hidden="true" />
            {visit.rating}/10
          </span>
        </div>
        <p>{visit.note}</p>
      </div>
      <div className="flex items-center justify-between border-t border-dashed border-primary/30 text-sm text-primary">
        <button aria-label="Visite précédente" onClick={() => turnPage(-1)}>
          <ArrowLeft size={19} />
        </button>
        {index + 1} / {visits.length}
        <button aria-label="Visite suivante" onClick={() => turnPage(1)}>
          <ArrowRight size={19} />
        </button>
      </div>
    </section>
  );
}
