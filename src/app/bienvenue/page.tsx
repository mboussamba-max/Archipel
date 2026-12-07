import { Entete, PiedDePage } from "@/components/Entete";
import { Bienvenue } from "@/components/espace/Bienvenue";

export const metadata = { title: "Bienvenue · Archipel" };

export default function PageBienvenue() {
  return (
    <>
      <Entete actif="/bienvenue" />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4 sm:p-8">
        <div>
          <p className="surtitre">Bienvenue dans Archipel</p>
          <h1 className="text-3xl font-extrabold">Présentez-nous votre entreprise.</h1>
          <p className="mt-2 text-sm text-encre-douce">Deux minutes ici, puis le diagnostic allume votre carte vivante.</p>
        </div>
        <Bienvenue />
        <PiedDePage />
      </main>
    </>
  );
}
