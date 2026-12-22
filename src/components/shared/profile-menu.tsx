"use client";
import { ChevronUp, LogOut } from "lucide-react";
import { SidebarMenuButton } from "~/components/ui/sidebar";
import type { User } from "next-auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { LogoutButton } from "~/components/auth/logout-button";
import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar";

export function ProfileMenu({
  user,
  mobile = false,
}: {
  user?: User;
  mobile?: boolean;
}) {
  const initials =
    user?.name
      ?.split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase() ?? "U";

  const avatar = (
    <Avatar className="h-9 w-9">
      <AvatarImage src={user?.image ?? ""} alt="" />
      <AvatarFallback className="bg-[#ffecad] text-xs font-semibold text-primary">
        {initials}
      </AvatarFallback>
    </Avatar>
  );
  const info = (
    <span className="min-w-0 flex-1">
      <span className="block truncate text-sm font-medium text-foreground">
        {user?.name?.trim() ? user.name : "Mon profil"}
      </span>
      <span className="block truncate text-xs text-muted-foreground">
        {user?.email}
      </span>
    </span>
  );
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {mobile ? (
          <button
            type="button"
            className="grid size-11 shrink-0 place-items-center rounded-full md:hidden"
            aria-label="Mon profil"
          >
            {avatar}
          </button>
        ) : (
          <SidebarMenuButton className="h-14 px-2">
            {avatar}
            {info}
            <ChevronUp className="size-4 text-muted-foreground" />
          </SidebarMenuButton>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side={mobile ? "bottom" : "top"}
        align="end"
        className={mobile ? "w-60 p-2" : "w-[--radix-popper-anchor-width]"}
      >
        {mobile && <div className="mb-1 border-b px-2 py-3">{info}</div>}
        <LogoutButton>
          <DropdownMenuItem className="cursor-pointer max-md:min-h-11">
            <LogOut className="mr-2 h-4 w-4" />
            Déconnexion
          </DropdownMenuItem>
        </LogoutButton>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
