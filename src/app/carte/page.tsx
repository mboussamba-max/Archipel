import { GardeAccueil } from "@/components/espace/GardeAccueil";
import { CarteVivante } from "@/components/CarteVivante";
import { Entete, PiedDePage } from "@/components/Entete";

export const metadata = { title: "Carte vivante · Archipel" };

export default function PageCarte() {
  return (
    <>
      <GardeAccueil />
      <Entete actif="/carte" />
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 sm:p-8">
        <div>
          <p className="surtitre">Carte vivante</p>
          <h1 className="text-3xl font-extrabold">Voyez votre entreprise respirer.</h1>
          <p className="mt-2 max-w-3xl text-sm text-encre-douce">
            Chaque point est un élément diagnostiqué. Touchez-en un pour comprendre, simulez l&apos;action recommandée et
            regardez l&apos;Indice réagir. Calculée à partir de votre dernier diagnostic.
          </p>
        </div>
        <CarteVivante />
        <PiedDePage />
      </main>
    </>
  );
}
