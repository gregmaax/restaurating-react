import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BookOpen, LockKeyhole } from "lucide-react";
import { currentSession } from "~/lib/auth";
import { Button } from "~/components/ui/button";
import { Brand } from "~/components/shared/brand";
import { SampleVisits } from "./sample-visits";
import styles from "./page.module.css";

export default async function HomePage() {
  const session = await currentSession();
  if (session?.user) redirect("/categories");
  return (
    <div className={styles.landing}>
      <header className="flex items-center justify-between gap-1 py-5 sm:py-8">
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
            Votre carnet
            <br />
            de bonnes
            <br />
            adresses.
          </h1>
          <p className="mx-auto my-4 max-w-[25rem] text-pretty leading-relaxed md:mx-0 md:my-6 md:pr-5 lg:my-8 lg:text-lg">
            Classez vos restaurants, notez chaque visite et gardez en mémoire
            les plats à recommander.
          </p>
          <Button asChild className="h-14 rounded-full px-7 text-base">
            <Link href="/auth/signin">
              <BookOpen aria-hidden="true" />
              Créer mon carnet
            </Link>
          </Button>
          <div className="mt-4 flex items-center gap-1.5 text-sm max-md:justify-center">
            <LockKeyhole size={15} aria-hidden="true" />
            Vos adresses restent privées.
          </div>
        </div>
        <div className={styles.album}>
          <div className={styles.postcard}>
            <Image
              alt=""
              width={1254}
              height={1254}
              unoptimized
              preload
              src="/terrasse.webp"
            />
          </div>
          <SampleVisits />
        </div>
      </main>
    </div>
  );
}
