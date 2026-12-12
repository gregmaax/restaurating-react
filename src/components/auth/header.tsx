import { Brand } from "~/components/shared/brand";

export default function Header({ label }: { label: string }) {
  return (
    <div className="flex w-full flex-col items-center gap-5">
      <Brand />
      <h1 className="display-face text-balance text-center text-3xl font-bold tracking-tight text-primary [overflow-wrap:anywhere]">
        {label}
      </h1>
    </div>
  );
}
