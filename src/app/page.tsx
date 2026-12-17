import "@fontsource-variable/dm-sans/index.css";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BookOpen } from "lucide-react";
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
      <header className="flex items-center justify-between gap-1 py-5 sm:py-8 md:px-[5%] md:py-[min(4.44svh,3rem)]">
        <Brand />
        <Button
          asChild
          variant="outline"
          className="rounded-full border-primary bg-transparent px-3 text-xs text-primary sm:px-5 sm:text-sm md:h-auto md:border-0 md:bg-[#fff9e9] md:px-7 md:py-3.5 md:text-lg md:font-semibold md:shadow-md md:hover:bg-secondary"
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
            <span className="relative inline-block">
              adresses.
              <svg
                aria-hidden="true"
                viewBox="0 0 420 24"
                className="absolute left-1 top-full hidden w-full -translate-y-1 -rotate-1 md:block"
              >
                <path d="M4 19 Q165 -3 413 11 Q204 7 6 24Z" fill="#ffb919" />
              </svg>
            </span>
          </h1>
          <p
            className={`${styles.intro} mx-auto my-5 max-w-[26rem] text-balance text-lg font-medium leading-snug md:mx-0 md:my-[1.5em] md:max-w-[29.375rem] md:font-[450]`}
          >
            Classez vos restaurants, notez chaque visite et gardez en mémoire
            les plats à recommander.
          </p>
          <Button
            asChild
            className="h-14 rounded-full px-7 text-base md:h-auto md:px-9 md:py-[0.95em] md:font-semibold md:leading-tight lg:text-[1.3125rem]"
          >
            <Link href="/auth/signin">
              <BookOpen className="md:hidden" aria-hidden="true" />
              Créer mon carnet
            </Link>
          </Button>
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
