import Image from "next/image";

export function CoverArt() {
  return (
    <Image
      alt=""
      width={1140}
      height={570}
      unoptimized
      src="/dejeuner.webp"
      className="cover-art"
    />
  );
}
