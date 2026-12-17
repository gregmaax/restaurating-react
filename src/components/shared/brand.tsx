import Image from "next/image";

export function Brand() {
  return (
    <span className="display-face inline-flex items-center gap-2 text-[1.3rem] font-extrabold leading-none tracking-[-.045em] text-primary min-[360px]:text-[1.55rem]">
      <Image src="/favicon.svg" alt="" width={36} height={36} unoptimized />
      restaurating
    </span>
  );
}
