import { Entete, PiedDePage } from "@/components/Entete";
import { CarteArchipel } from "@/components/CarteArchipel";
import { ILES_CARTE, PONTS } from "@/data/demo";

export const metadata = { title: "La carte · Archipel" };

export default function PageCarte() {
  const fragiles = PONTS.filter((p) => p.fragile).length;
  return (
    <>
      <Entete actif="/carte" />
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-8">
        <div>
          <p className="surtitre">La carte de l&apos;archipel</p>
          <h1 className="text-3xl font-extrabold">
            {ILES_CARTE.length} îles, {PONTS.length} ponts, {fragiles} ponts fragiles.
          </h1>
          <p className="mt-2 text-sm text-encre-douce">
            Choisissez une île pour voir ce qu&apos;Archipel y a trouvé. Données de démonstration.
          </p>
        </div>
        <CarteArchipel iles={ILES_CARTE} ponts={PONTS} />
        <PiedDePage />
      </main>
    </>
  );
}
