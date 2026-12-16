"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { SidebarTrigger, useSidebar } from "~/components/ui/sidebar";
import { Brand } from "./brand";

export function AppHeader() {
  const pathname = usePathname();
  const { open } = useSidebar();
  const home = pathname === "/categories" || pathname === "/";

  return (
    <header className="flex items-center gap-3 border-b px-4 py-3 md:border-0 md:p-0">
      <SidebarTrigger
        className={`size-10 text-primary md:fixed md:top-7 md:z-20 md:size-9 md:rounded-full md:border md:bg-background md:shadow-sm md:transition-[left,background-color] md:duration-200 md:ease-linear md:hover:bg-secondary lg:top-10 [&_svg]:size-5 ${open ? "md:left-[calc(var(--sidebar-width)-1.125rem)]" : "md:left-0 md:rounded-l-none md:border-l-0"}`}
      />
      <Link href="/categories" className="md:hidden">
        <Brand />
      </Link>
      {!home && (
        <div className="mx-auto hidden w-full max-w-[1280px] px-10 pt-8 md:block lg:px-14 lg:pt-12">
          <Link
            href="/categories"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Mes adresses
          </Link>
        </div>
      )}
    </header>
  );
}
