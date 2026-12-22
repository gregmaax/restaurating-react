import { Bookmark } from "lucide-react";

const colors = [
  "fill-[#ffb5ab] text-[#c22a20]",
  "fill-[#ffda58] text-[#975e00]",
  "fill-[#b2c5ff] text-primary",
];

export function CategoryBookmark({
  index,
  size,
}: {
  index: number;
  size?: number;
}) {
  return (
    <Bookmark
      aria-hidden="true"
      size={size}
      className={colors[index % colors.length]}
    />
  );
}
