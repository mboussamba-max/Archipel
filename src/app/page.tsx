import Link from "next/link";
import { ActionsVivantes } from "@/components/ActionsVivantes";
import { CarteVivante } from "@/components/CarteVivante";
import { Entete, PiedDePage } from "@/components/Entete";
import { GardeAccueil } from "@/components/espace/GardeAccueil";
import { MentionDemo } from "@/components/espace/NomEntreprise";
import { OPPORTUNITE_DEMO } from "@/data/demo";

export default function Cockpit() {
  return (
    <>
      <GardeAccueil />
      <Entete actif="/" />
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="surtitre">Cockpit dirigeant</p>
            <h1 className="text-3xl font-extrabold">Voyez, décidez, agissez.</h1>
          </div>
          <MentionDemo />
        </div>

        <CarteVivante />

        <section className="flex flex-wrap gap-4">
          <div className="min-w-0 flex-[999_1_560px] rounded-2xl border border-trait bg-white p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold">Le plan en marche</h2>
              <Link href="/projet?modele=plan-consolidation" className="rounded-lg bg-marque px-4 py-2.5 text-sm font-semibold text-papier hover:bg-marine">
                Ouvrir le Gantt
              </Link>
            </div>
            <ActionsVivantes />
          </div>
          <div className="flex flex-[1_1_320px] flex-col gap-4">
            <div className="flex flex-col gap-3 rounded-2xl border border-trait bg-white p-6">
              <p className="surtitre">Horizon · exemple d&apos;opportunité</p>
              <h3 className="text-lg font-bold">{OPPORTUNITE_DEMO.titre}</h3>
              <p className="text-sm text-encre-douce">Vos données existent déjà. Comparée à 3 solutions du marché.</p>
              <Link href="/horizon" className="self-start rounded-lg bg-marque px-5 py-3 text-sm font-semibold text-papier hover:bg-marine">
                Voir l&apos;opportunité
              </Link>
            </div>
            <div className="flex flex-col gap-2 rounded-2xl bg-brume p-6">
              <p className="surtitre !text-marine">Vigie · dans 6 à 18 mois</p>
              <p className="text-sm">
                [Évolution réglementaire à venir] touchera vos données clients. Action recommandée : tenir un registre
                des traitements.
              </p>
            </div>
          </div>
        </section>
        <PiedDePage />
      </main>
    </>
  );
}
