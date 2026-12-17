import "@fontsource-variable/fraunces/full.css";
import "~/styles/globals.css";

import { SessionProvider } from "next-auth/react";
import { currentSession } from "~/lib/auth";

import { GeistSans } from "geist/font/sans";
import { Toaster } from "~/components/ui/sonner";

export const metadata = {
  title: "Restaurating",
  description:
    "Ajoutez, notez, et retrouvez facilement vos restaurants favoris.",
  icons: {
    icon: [
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await currentSession();

  return (
    <SessionProvider session={session}>
      <html lang="fr" className={GeistSans.variable}>
        <body>
          {children}
          <Toaster richColors />
        </body>
      </html>
    </SessionProvider>
  );
}
