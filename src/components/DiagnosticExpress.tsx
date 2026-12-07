"use client";

import { useEffect, useRef, useState } from "react";
import type { Reponses, ResultatIndice } from "@/lib/indice";
import { niveau, troisPriorites } from "@/lib/indice";
import { ILES, QUESTIONS, type Ile } from "@/lib/referentiel";
import { Barre } from "./Entete";

const ETAPES: Ile[] = ["boussole", "recif", "cartographe"];

type Message = { de: "archipel" | "vous" | "constat"; texte: string };

export function DiagnosticExpress() {
  const [index, setIndex] = useState(0);
  const [reponses, setReponses] = useState<Reponses>({});
  const [fil, setFil] = useState<Message[]>([
    { de: "archipel", texte: "Bonjour. Je vais vous poser quelques questions courtes sur votre entreprise." },
    { de: "archipel", texte: QUESTIONS[0].texte },
  ]);
  const [resultat, setResultat] = useState<ResultatIndice | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const finRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    finRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [fil]);

  const question = QUESTIONS[index];
  const ileCourante = question?.ile;

  async function repondre(optionId: string) {
    const option = question.options.find((o) => o.id === optionId)!;
    const nouvelles = { ...reponses, [question.id]: optionId };
    setReponses(nouvelles);

    const suite: Message[] = [{ de: "vous", texte: option.libelle }];
    if (option.constat) suite.push({ de: "constat", texte: option.constat });

    const prochaine = QUESTIONS[index + 1];
    if (prochaine) {
      if (prochaine.ile !== question.ile) {
        suite.push({ de: "archipel", texte: `Merci. Passons à ${ILES[prochaine.ile].domaine.toLowerCase()}.` });
      }
      suite.push({ de: "archipel", texte: prochaine.texte });
      setFil((f) => [...f, ...suite]);
      setIndex(index + 1);
      return;
    }

    setFil((f) => [...f, ...suite, { de: "archipel", texte: "Merci. Je calcule votre Indice Archipel." }]);
    setIndex(index + 1);
    try {
      const res = await fetch("/api/diagnostic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reponses: nouvelles }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setResultat(await res.json());
      try { localStorage.setItem("archipel.diagnostic", JSON.stringify(nouvelles)); } catch { /* stockage indisponible */ }
    } catch {
      setErreur("Le calcul n'a pas abouti. Vérifiez votre connexion et réessayez.");
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-2xl bg-marine p-5 text-papier">
        <div className="mb-2 flex gap-1.5" role="progressbar" aria-valuemin={0} aria-valuemax={QUESTIONS.length} aria-valuenow={index} aria-label="Progression du diagnostic">
          {ETAPES.map((e) => {
            const fait = resultat || ETAPES.indexOf(e) < ETAPES.indexOf(ileCourante ?? "cartographe");
            const enCours = !resultat && e === ileCourante;
            return <div key={e} className={`h-1.5 flex-1 rounded-full ${fait || enCours ? "bg-ciel" : "bg-clair-doux/30"}`} />;
          })}
        </div>
        <div className="flex justify-between text-xs text-clair-doux">
          {ETAPES.map((e) => (
            <span key={e} className={!resultat && e === ileCourante ? "font-bold text-papier" : ""}>
              {ILES[e].nom}
              {!resultat && e === ileCourante ? " · en cours" : ""}
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3" aria-live="polite">
        {fil.map((m, i) =>
          m.de === "vous" ? (
            <p key={i} className="max-w-[85%] self-end rounded-2xl rounded-br-sm bg-marque px-4 py-3 text-sm text-papier">
              {m.texte}
            </p>
          ) : m.de === "constat" ? (
            <p key={i} className="max-w-[85%] rounded-xl bg-brume px-4 py-3 text-sm">
              <b className="text-marine">Constat ajouté à vos priorités</b>
              <br />
              {m.texte}
            </p>
          ) : (
            <p key={i} className="max-w-[85%] rounded-2xl rounded-bl-sm border border-trait bg-white px-4 py-3 text-sm">
              {m.texte}
            </p>
          ),
        )}
        <div ref={finRef} />
      </div>

      {question && (
        <div className="flex flex-wrap gap-2">
          {question.options.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => repondre(o.id)}
              className="min-h-11 rounded-full border-[1.5px] border-marque bg-white px-4 py-2 text-sm font-semibold text-marine hover:bg-brume"
            >
              {o.libelle}
            </button>
          ))}
        </div>
      )}

      {erreur && <p role="alert" className="rounded-lg bg-brume p-4 text-sm">{erreur}</p>}

      {resultat && (
        <section className="flex flex-col gap-4 rounded-2xl border border-trait bg-white p-6">
          <p className="surtitre">Votre Indice Archipel</p>
          <p className="text-6xl leading-none font-extrabold text-marine">
            {resultat.global}
            <span className="text-2xl text-encre-douce"> / 100</span>
          </p>
          {ETAPES.map((e) => (
            <div key={e}>
              <p className="flex justify-between text-sm font-semibold">
                <span>{ILES[e].nom} · {ILES[e].domaine}</span>
                <span>
                  {resultat.iles[e].score} / 100 · {niveau(resultat.iles[e].score)}
                </span>
              </p>
              <div className="mt-2"><Barre score={resultat.iles[e].score} fort={e === resultat.prioritaire} /></div>
            </div>
          ))}
          <h2 className="mt-2 text-lg font-bold">Vos 3 priorités</h2>
          <ol className="list-decimal space-y-1 pl-5 text-sm">
            {troisPriorites(resultat).map((a) => (
              <li key={a.titre}>{a.titre}</li>
            ))}
          </ol>
          <a href="/projet?modele=plan-consolidation" className="self-start rounded-lg bg-marque px-5 py-3 text-sm font-semibold text-papier hover:bg-marine">
            Mettre en œuvre ce plan
          </a>
        </section>
      )}
    </div>
  );
}
