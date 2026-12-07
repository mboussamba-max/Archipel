import Link from "next/link";
import { Barre, Entete, PiedDePage } from "@/components/Entete";
import { CarteVivante } from "@/components/CarteVivante";
import { Priorites } from "@/components/Priorites";
import { ENTREPRISE_DEMO, OPPORTUNITE_DEMO, REPONSES_DEMO } from "@/data/demo";
import { calculerIndice, niveau, troisPriorites } from "@/lib/indice";
import { ILES, PHARES } from "@/lib/referentiel";

export default function Cockpit() {
  const r = calculerIndice(REPONSES_DEMO);
  const priorites = troisPriorites(r).map((a) => ({
    titre: a.titre,
    detail: `Phare ${PHARES[a.phare]} · jusqu'à +${a.gain} points sur ${ILES[a.ile].nom}`,
  }));

  return (
    <>
      <Entete actif="/" entreprise={ENTREPRISE_DEMO} />
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="surtitre">Cockpit dirigeant</p>
            <h1 className="text-3xl font-extrabold">Voici votre archipel cette semaine.</h1>
          </div>
          <p className="text-sm text-encre-douce">Données de démonstration · grille {r.version}</p>
        </div>

        <CarteVivante />

        <section aria-label="Indice Archipel" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-2 rounded-2xl bg-marine p-7 text-papier">
            <p className="surtitre !text-ciel">Indice Archipel</p>
            <p className="text-7xl leading-none font-extrabold">
              {r.global}
              <span className="text-2xl text-clair-doux"> / 100</span>
            </p>
            <p className="text-sm text-clair-doux">Île prioritaire : {ILES[r.prioritaire].nom}</p>
          </div>
          {(["boussole", "recif", "cartographe"] as const).map((ile) => {
            const s = r.iles[ile];
            const prio = ile === r.prioritaire;
            return (
              <div
                key={ile}
                className={`flex flex-col gap-3 rounded-2xl bg-white p-6 ${prio ? "border-2 border-marine" : "border border-trait"}`}
              >
                <p className={`surtitre ${prio ? "!text-marine" : ""}`}>
                  {ILES[ile].nom} · {ILES[ile].domaine}
                </p>
                <p className="text-4xl font-extrabold">{s.score}</p>
                <Barre score={s.score} fort={prio} />
                <p className="text-sm text-encre-douce">Niveau : {niveau(s.score)}</p>
              </div>
            );
          })}
        </section>

        <section className="flex flex-wrap gap-4">
          <div className="min-w-0 flex-[999_1_560px] rounded-2xl border border-trait bg-white p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold">Vos 3 priorités de la semaine</h2>
              <Link href="/projet?modele=plan-consolidation" className="rounded-lg bg-marque px-4 py-2.5 text-sm font-semibold text-papier hover:bg-marine">
                Mettre en œuvre le plan
              </Link>
            </div>
            <Priorites items={priorites} />
          </div>
          <div className="flex flex-[1_1_320px] flex-col gap-4">
            <div className="flex flex-col gap-3 rounded-2xl border border-trait bg-white p-6">
              <p className="surtitre">Horizon · nouvelle opportunité</p>
              <h3 className="text-lg font-bold">{OPPORTUNITE_DEMO.titre}</h3>
              <p className="text-sm text-encre-douce">Vos données existent déjà. Comparée à 3 solutions du marché.</p>
              <Link
                href="/horizon"
                className="self-start rounded-lg bg-marque px-5 py-3 text-sm font-semibold text-papier hover:bg-marine"
              >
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
