import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LockKeyhole } from "lucide-react";
import { currentSession } from "~/lib/auth";
import { Button } from "~/components/ui/button";
import { Brand } from "~/components/shared/brand";

export default async function HomePage() {
  const session = await currentSession();
  if (session?.user) redirect("/categories");
  return (
    <div className="landing">
      <header className="flex items-center justify-between gap-2 py-6 sm:py-8">
        <Brand />
        <Button
          asChild
          variant="outline"
          className="rounded-full border-primary bg-transparent px-3 text-xs text-primary sm:px-5 sm:text-sm"
        >
          <Link href="/auth/signin">Se connecter</Link>
        </Button>
      </header>
      <main>
        <div>
          <h1 className="display-face">
            On retourne
            <br />
            où, déjà&nbsp;?
          </h1>
          <p>
            Gardez vos adresses et notez vos repas. Même si vous avez oublié le
            nom du restaurant, «&nbsp;raviolis maison&nbsp;» suffit pour le
            retrouver.
          </p>
          <Button asChild className="h-12 rounded-full px-6 text-base">
            <Link href="/auth/signin">Ajouter ma première adresse</Link>
          </Button>
          <div className="privacy mt-4 flex items-center gap-1.5 text-sm max-md:justify-center">
            <LockKeyhole size={15} aria-hidden="true" />
            Vos adresses restent privées.
          </div>
        </div>
        <Image
          alt=""
          width={1254}
          height={1254}
          unoptimized
          preload
          src="/terrasse.webp"
        />
      </main>
    </div>
  );
}
