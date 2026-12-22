"use client";

import { usePathname } from "next/navigation";
import { CategoryBookmark } from "~/components/categories/category-bookmark";
import Link from "next/link";
import { House } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "~/components/ui/sidebar";
import { ProfileMenu } from "./profile-menu";
import { CreateCategoryDialog } from "~/components/categories/create-category-dialog";
import { Brand } from "./brand";

import type { Category } from "~/server/db/schema";
import type { User } from "next-auth";

export function SideMenu({
  categories,
  user,
}: {
  categories: Category[];
  user: (User & { role: "ADMIN" | "USER"; isOAuth: boolean }) | undefined;
}) {
  const pathname = usePathname();
  const { isMobile } = useSidebar();
  if (isMobile) return null;
  return (
    <Sidebar
      className="border-sidebar-border"
      variant="sidebar"
      collapsible="offcanvas"
    >
      <SidebarHeader className="px-5 pb-5 pt-7">
        <Link href="/categories" aria-label="Restaurating, accueil">
          <Brand />
        </Link>
      </SidebarHeader>
      <SidebarContent className="px-3">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === "/categories"}
                  className="h-11 rounded-2xl px-3 font-medium data-[active=true]:text-primary"
                >
                  <Link href="/categories">
                    <House />
                    <span>Mes adresses</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup className="mt-3">
          <SidebarGroupLabel className="mb-2 h-10 gap-2 pl-3 pr-0 text-xs">
            Mes catégories
            <span className="rounded bg-white px-1.5 py-0.5 tabular-nums">
              {categories.length}
            </span>
            <CreateCategoryDialog iconOnly />
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {categories.length === 0 && (
                <p className="px-3 py-2 text-xs leading-relaxed text-muted-foreground">
                  Créez une catégorie pour regrouper vos restaurants.
                </p>
              )}
              {categories.map((category, index) => (
                <SidebarMenuItem key={category.id}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === `/categories/${category.slug}`}
                    className="h-11 rounded-2xl px-3 data-[active=true]:text-primary"
                  >
                    <Link href={`/categories/${category.slug}`}>
                      <CategoryBookmark index={index} />
                      <span className="truncate">{category.name}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="m-4 mt-6 border-t px-0 pt-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <ProfileMenu user={user} />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
