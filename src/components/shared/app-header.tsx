"use client";

import Link from "next/link";
import { SidebarTrigger, useSidebar } from "~/components/ui/sidebar";
import { Brand } from "./brand";

import { ProfileMenu } from "./profile-menu";
import type { User } from "next-auth";
export function AppHeader({ user }: { user?: User }) {
  const { open } = useSidebar();

  return (
    <header className="flex items-center justify-between gap-3 border-b px-4 py-3 md:border-0 md:p-0">
      <SidebarTrigger
        className={`hidden size-10 text-primary md:fixed md:top-7 md:z-20 md:inline-flex md:size-9 md:border md:bg-background md:shadow-sm md:transition-[left,background-color] md:duration-200 md:ease-linear md:hover:bg-secondary lg:top-10 [&_svg]:size-5 ${open ? "md:left-[calc(var(--sidebar-width)-1.125rem)]" : "md:left-0 md:rounded-l-none md:border-l-0"}`}
      />
      <Link href="/categories" className="md:hidden">
        <Brand />
      </Link>
      <ProfileMenu mobile user={user} />
    </header>
  );
}
