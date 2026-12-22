import { SidebarProvider } from "~/components/ui/sidebar";
import { SideMenu } from "~/components/shared/side-menu";
import { getSpecificUserCategories } from "~/server/queries/categories";
import { currentUser } from "~/lib/auth";
import { AppHeader } from "~/components/shared/app-header";

export const dynamic = "force-dynamic";

export default async function HomeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [categories, user] = await Promise.all([
    getSpecificUserCategories(),
    currentUser(),
  ]);
  return (
    <SidebarProvider>
      <a
        href="#main-content"
        className="sr-only z-50 rounded bg-white p-3 focus:not-sr-only focus:absolute"
      >
        Aller au contenu
      </a>
      <SideMenu categories={categories} user={user} />
      <div className="app-surface">
        <AppHeader user={user} />
        <main id="main-content" className="page-content">
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}
