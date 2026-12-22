import { useId } from "react";
import type { RestaurantWithVisits } from "~/server/queries/restaurants";

const stampDate = new Intl.DateTimeFormat("fr-FR", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function VisitStamp({
  restaurant: { city, history },
}: {
  restaurant: Pick<RestaurantWithVisits, "city" | "history">;
}) {
  const id = useId();
  // The query orders dated visits newest first, then undated visits.
  const last = history[0];
  const label = last?.visitedOn
    ? stampDate.format(new Date(last.visitedOn)).toUpperCase()
    : last
      ? `${history.length} VISITE${history.length > 1 ? "S" : ""}`
      : "À DÉCOUVRIR";
  const place = city.trim().toUpperCase();
  const caption = place.length > 15 ? "★ ★ ★" : `★ ${place} ★`;

  return (
    <svg
      role="img"
      aria-label={last?.visitedOn ? `Dernière visite le ${label}` : label}
      viewBox="0 0 120 120"
      width="80"
      className={`visit-stamp shrink-0 ${last ? "-rotate-[10deg] text-[#175e52]" : "rotate-[8deg] text-[#344cc4]"}`}
    >
      <defs>
        <path id={`${id}-top`} d="M17 60a43 43 0 0 1 86 0" />
        <path id={`${id}-bottom`} d="M10 60a50 50 0 0 0 100 0" />
        <filter id={`${id}-ink`}>
          <feTurbulence baseFrequency=".67" numOctaves="3" />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 2 .24" />
          <feComposite in="SourceGraphic" operator="in" />
        </filter>
      </defs>
      <g filter={`url(#${id}-ink)`}>
        <g fill="none" stroke="currentColor">
          <circle cx="60" cy="60" r="55" strokeWidth="2.6" />
          <circle cx="60" cy="60" r="51.8" />
          <circle cx="60" cy="60" r="38" strokeWidth="1.5" />
          <rect
            x="3"
            y="46"
            width="114"
            height="28"
            rx="3"
            fill="white"
            strokeWidth="2"
          />
        </g>
        <g
          fill="currentColor"
          textAnchor="middle"
          fontWeight="800"
          fontSize="10"
          letterSpacing="1.6"
        >
          <text>
            <textPath href={`#${id}-top`} startOffset="50%">
              {last?.visitedOn ? "DERNIÈRE VISITE" : "MON CARNET"}
            </textPath>
          </text>
          <text letterSpacing={place.length > 10 ? 0 : 1.6}>
            <textPath href={`#${id}-bottom`} startOffset="50%">
              {caption}
            </textPath>
          </text>
          <text
            x="60"
            y="65"
            fontSize={label.length > 12 ? 13 : 14}
            letterSpacing="0"
            textLength={label.length > 10 ? 98 : undefined}
            lengthAdjust="spacingAndGlyphs"
          >
            {label}
          </text>
          <path d="M60 26l2 6 7 0-5 4 2 6-6-4-6 4 2-6-5-4h7zM38 84h14l8-5 8 5h14l-14 2-8 5-8-5z" />
        </g>
      </g>
    </svg>
  );
}
