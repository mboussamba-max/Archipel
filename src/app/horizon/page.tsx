import Image from "next/image";
import { Entete, PiedDePage } from "@/components/Entete";
import { OPPORTUNITE_DEMO as O } from "@/data/demo";

export const metadata = { title: "Horizon · Archipel" };

export default function PageHorizon() {
  return (
    <>
      <Entete actif="/horizon" />
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-8">
        <div className="flex flex-wrap items-stretch gap-6">
          <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-3">
            <p className="rounded-lg bg-brume px-3 py-2 text-sm text-marine">
              Exemple d&apos;opportunité. Horizon analysera vos propres données dans une prochaine version.
            </p>
            <p className="surtitre">Horizon · opportunité type</p>
            <h1 className="text-4xl leading-tight font-extrabold">{O.titre}.</h1>
            <p className="text-base leading-relaxed text-encre-douce">{O.resume}</p>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-brume px-3.5 py-1.5 text-sm font-semibold text-marine">
                Îles reliées : {O.iles.join(" · ")}
              </span>
              <span className="rounded-full bg-brume px-3.5 py-1.5 text-sm font-semibold text-marine">
                Données : déjà disponibles
              </span>
            </div>
          </div>
          <div className="flex flex-[1_1_300px] flex-col gap-3 rounded-2xl bg-marine p-6 text-papier">
            <p className="surtitre !text-ciel">Estimation</p>
            <p className="text-sm text-clair-doux">Revenu additionnel</p>
            <p className="text-3xl font-extrabold">{O.revenu}</p>
            <p className="text-sm text-clair-doux">Investissement · délai</p>
            <p className="text-xl font-bold">
              {O.investissement} · {O.delai}
            </p>
          </div>
        </div>

        <section className="flex flex-col gap-4 rounded-2xl border border-trait bg-white p-6">
          <h2 className="text-xl font-bold">Comparaison aux solutions existantes</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead>
                <tr className="bg-papier">
                  <th scope="col" className="border-b border-trait px-4 py-3.5">Option</th>
                  {O.criteres.map((c) => (
                    <th key={c} scope="col" className="border-b border-trait px-4 py-3.5">{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {O.options.map((o) => (
                  <tr key={o.nom} className={o.augmentee ? "bg-brume font-bold" : ""}>
                    <th scope="row" className={`border-b border-trait px-4 py-3.5 ${o.augmentee ? "text-marine" : ""}`}>
                      {o.nom}
                    </th>
                    {o.valeurs.map((v, i) => (
                      <td key={i} className="border-b border-trait px-4 py-3.5">{v}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm text-encre-douce">
            La solution augmentée part de la meilleure base existante et ajoute la brique qui manque à toutes : le lien
            WhatsApp payable en Mobile Money.
          </p>
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          {O.etapes.map((e, i) => (
            <div key={e.titre} className="rounded-2xl border border-trait bg-white p-5">
              <p className="mb-2 text-3xl font-extrabold text-marque">{i + 1}</p>
              <h3 className="mb-1.5 font-bold">{e.titre}</h3>
              <p className="text-sm text-encre-douce">{e.texte}</p>
            </div>
          ))}
        </section>

        <div className="flex flex-wrap gap-3">
          <a href="/projet?modele=horizon-suivi-livraison" className="rounded-lg bg-marque px-6 py-3.5 font-semibold text-papier hover:bg-marine">
            Mettre en œuvre ce projet
          </a>
          <a href="tel:+24174664565" className="rounded-lg border-[1.5px] border-marque bg-white px-6 py-3.5 font-semibold text-marine">
            Être accompagné par IDEAL Consulting · +241 74 66 45 65
          </a>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <PiedDePage note="Exemple d'opportunité" />
          <Image src="/ideal-consulting-logo.png" alt="IDEAL Consulting" width={48} height={44} />
        </div>
      </main>
    </>
  );
}
