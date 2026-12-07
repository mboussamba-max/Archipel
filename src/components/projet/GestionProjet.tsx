"use client";

import { useEffect, useMemo, useState } from "react";
import { REPONSES_DEMO } from "@/data/demo";
import { calculerIndice, type Reponses } from "@/lib/indice";
import { MODELES, ROLES, modeleDepuisDiagnostic, type ModeleProjet } from "@/lib/modeles";
import {
  ErreurPlanification,
  STATUTS,
  aujourdhui,
  avancement,
  dateCourte,
  enRetard,
  joursRestants,
  planifier,
  prochaineEcheance,
  versDate,
  versIso,
  type Statut,
  type TachePlanifiee,
} from "@/lib/planification";
import { Gantt } from "./Gantt";

interface Membre { id: string; nom: string; role: string }

interface EtatProjet {
  modeleId: string;
  nom: string;
  debut: string;
  fin: string;
  chefId: string;
  equipe: Membre[];
  statuts: Record<string, Statut>;
  responsables: Record<string, string>; // tâche → id du membre
}

const CLE = "archipel.projets.v1";
const EQUIPE_EXEMPLE: Membre[] = [
  { id: "m1", nom: "Clarisse Mba", role: "Chef de projet" },
  { id: "m2", nom: "Patrick Ndong", role: "Référent IT" },
  { id: "m3", nom: "Sandrine Obame", role: "Commercial" },
  { id: "m4", nom: "Hervé Mintsa", role: "Direction financière" },
  { id: "m5", nom: "Consultant IDEAL", role: "Consultant IDEAL" },
];

function lire<T>(cle: string): T | null {
  try { const v = localStorage.getItem(cle); return v ? (JSON.parse(v) as T) : null; } catch { return null; }
}
function ecrire(cle: string, v: unknown) {
  try { localStorage.setItem(cle, JSON.stringify(v)); } catch { /* stockage indisponible : le projet reste en mémoire */ }
}

/** Le plan de consolidation part du dernier diagnostic réalisé, sinon des réponses de démonstration. */
function chargerModele(id: string): ModeleProjet {
  if (MODELES[id]) return MODELES[id];
  const reponses = lire<Reponses>("archipel.diagnostic") ?? REPONSES_DEMO;
  return modeleDepuisDiagnostic(calculerIndice(reponses));
}

/** Dates proposées : lundi prochain → vendredi de la dernière semaine conseillée. */
function datesProposees(jour: string, semaines: number) {
  const d = versDate(jour);
  const decalage = (8 - d.getUTCDay()) % 7 || 7;
  const debut = new Date(d.getTime() + decalage * 86_400_000);
  const fin = new Date(debut.getTime() + ((semaines - 1) * 7 + 4) * 86_400_000);
  return { debut: versIso(debut), fin: versIso(fin) };
}

function nouvelEtat(modeleId: string, jour: string): EtatProjet {
  const m = chargerModele(modeleId);
  const { debut, fin } = datesProposees(jour, m.semainesConseillees);
  const responsables: Record<string, string> = {};
  for (const t of m.taches) {
    const membre = EQUIPE_EXEMPLE.find((p) => p.role === t.role);
    if (membre) responsables[t.id] = membre.id;
  }
  return { modeleId, nom: m.nom, debut, fin, chefId: "m1", equipe: EQUIPE_EXEMPLE, statuts: {}, responsables };
}

export function GestionProjet({ modeleInitial = "plan-consolidation" }: { modeleInitial?: string }) {
  const [jour, setJour] = useState<string | null>(null);
  const [etat, setEtat] = useState<EtatProjet | null>(null);

  // date du jour et projet sauvegardé : lus côté navigateur uniquement
  useEffect(() => {
    const j = aujourdhui();
    const demande = new URLSearchParams(location.search).get("modele") ?? modeleInitial;
    const sauves = lire<Record<string, EtatProjet>>(CLE) ?? {};
    setJour(j);
    setEtat(sauves[demande] ?? nouvelEtat(demande, j));
  }, [modeleInitial]);

  useEffect(() => {
    if (!etat) return;
    const sauves = lire<Record<string, EtatProjet>>(CLE) ?? {};
    ecrire(CLE, { ...sauves, [etat.modeleId]: etat });
  }, [etat]);

  const modele = useMemo(() => (etat ? chargerModele(etat.modeleId) : null), [etat?.modeleId]); // eslint-disable-line react-hooks/exhaustive-deps
  const plan = useMemo<{ taches: TachePlanifiee[]; erreur?: string }>(() => {
    if (!etat || !modele) return { taches: [] };
    try { return { taches: planifier(modele.taches, etat.debut, etat.fin) }; }
    catch (e) { return { taches: [], erreur: e instanceof ErreurPlanification ? e.message : "Planification impossible" }; }
  }, [modele, etat?.debut, etat?.fin]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!etat || !jour || !modele) {
    return <p className="rounded-2xl border border-trait bg-white p-6 text-sm text-encre-douce">Chargement du projet…</p>;
  }

  const maj = (p: Partial<EtatProjet>) => setEtat({ ...etat, ...p });
  const nomDe = (id?: string) => etat.equipe.find((m) => m.id === id)?.nom ?? "";
  const suivi = Object.fromEntries(plan.taches.map((t) => [t.id, { statut: etat.statuts[t.id] ?? "a_faire" }]));
  const retards = plan.taches.filter((t) => enRetard(t, etat.statuts[t.id] ?? "a_faire", jour));
  const prochaine = prochaineEcheance(plan.taches, suivi, jour);
  const restant = joursRestants(etat.fin, jour);
  const chef = etat.equipe.find((m) => m.id === etat.chefId);

  const changerModele = (id: string) => {
    const sauves = lire<Record<string, EtatProjet>>(CLE) ?? {};
    setEtat(sauves[id] ?? nouvelEtat(id, jour));
    history.replaceState(null, "", `?modele=${id}${location.hash}`);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* 1. Cadrage du projet */}
      <section className="flex flex-col gap-4 rounded-2xl border border-trait bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="surtitre">Origine : {modele.origine}</p>
          <label className="flex w-full min-w-0 items-center gap-2 text-sm sm:w-auto">
            <span className="text-encre-douce">Projet</span>
            <select value={etat.modeleId} onChange={(e) => changerModele(e.target.value)} className="min-h-11 w-full min-w-0 flex-1 truncate rounded-lg border border-trait bg-papier px-3 text-base sm:w-auto sm:text-sm">
              <option value="plan-consolidation">Plan de consolidation (diagnostic)</option>
              {Object.values(MODELES).map((m) => <option key={m.id} value={m.id}>Horizon : {m.nom}</option>)}
            </select>
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="flex flex-col gap-1.5 text-sm font-semibold lg:col-span-2">
            Nom du projet
            <input value={etat.nom} onChange={(e) => maj({ nom: e.target.value })} className="min-h-11 w-full min-w-0 rounded-lg border border-trait px-3 text-base font-normal" />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            Date de début
            <input type="date" value={etat.debut} onChange={(e) => e.target.value && maj({ debut: e.target.value })} className="min-h-11 w-full min-w-0 rounded-lg border border-trait px-3 text-base font-normal" />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            Date de fin
            <input type="date" value={etat.fin} onChange={(e) => e.target.value && maj({ fin: e.target.value })} className="min-h-11 w-full min-w-0 rounded-lg border border-trait px-3 text-base font-normal" />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-semibold lg:col-span-2">
            Chef de projet
            <select value={etat.chefId} onChange={(e) => maj({ chefId: e.target.value })} className="min-h-11 w-full min-w-0 rounded-lg border border-trait bg-white px-3 text-base font-normal">
              {etat.equipe.map((m) => <option key={m.id} value={m.id}>{m.nom} · {m.role}</option>)}
            </select>
          </label>
          <p className="self-end text-sm text-encre-douce lg:col-span-2">
            Les tâches et leurs échéances se recalculent dès que vous changez une date, en jours ouvrés (lundi au vendredi).
          </p>
        </div>
        {plan.erreur && <p role="alert" className="rounded-lg bg-brume p-3 text-sm font-semibold text-marine">{plan.erreur}</p>}
      </section>

      {/* 2. Indicateurs de suivi */}
      <section aria-label="Suivi du projet" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl bg-marine p-6 text-papier">
          <p className="surtitre !text-ciel">Avancement</p>
          <p className="text-5xl font-extrabold">{avancement(plan.taches, suivi)} %</p>
          <p className="mt-1 text-sm text-clair-doux">Chef de projet : {chef?.nom ?? "à nommer"}</p>
        </div>
        <div className={`rounded-2xl bg-white p-6 ${retards.length ? "border-2 border-fragile" : "border border-trait"}`}>
          <p className="surtitre">Tâches en retard</p>
          <p className="text-5xl font-extrabold">{retards.length}</p>
          <p className="mt-1 text-sm text-encre-douce">{retards.length ? retards.map((t) => t.titre).slice(0, 2).join(" · ") : "Aucun retard"}</p>
        </div>
        <div className="rounded-2xl border border-trait bg-white p-6">
          <p className="surtitre">Prochaine échéance</p>
          <p className="text-2xl font-extrabold">{prochaine ? dateCourte(prochaine.echeance, true) : "Aucune"}</p>
          <p className="mt-1 text-sm text-encre-douce">{prochaine ? `${prochaine.titre} · ${nomDe(etat.responsables[prochaine.id]) || "responsable à nommer"}` : "Toutes les tâches sont faites"}</p>
        </div>
        <div className="rounded-2xl border border-trait bg-white p-6">
          <p className="surtitre">Fin du projet</p>
          <p className="text-2xl font-extrabold">{dateCourte(etat.fin, true)}</p>
          <p className="mt-1 text-sm text-encre-douce">{restant >= 0 ? `${restant} jours restants` : `Dépassée de ${-restant} jours`}</p>
        </div>
      </section>

      {/* 3. Gantt */}
      {plan.taches.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-bold">Planning</h2>
          <Gantt taches={plan.taches} statuts={etat.statuts} responsables={Object.fromEntries(plan.taches.map((t) => [t.id, nomDe(etat.responsables[t.id])]))} debut={etat.debut} fin={etat.fin} jour={jour} />
        </section>
      )}

      {/* 4. Tâches */}
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold">Tâches et échéances</h2>
        <ul className="flex flex-col gap-2">
          {plan.taches.map((t) => {
            const st = etat.statuts[t.id] ?? "a_faire";
            const retard = enRetard(t, st, jour);
            return (
              <li key={t.id} className={`grid gap-3 rounded-xl bg-white p-4 md:grid-cols-[1fr_200px_150px_140px] md:items-center ${retard ? "border-2 border-fragile" : "border border-trait"}`}>
                <div>
                  <p className="text-xs font-semibold text-marque">{t.phase}{t.jalon ? " · jalon" : ""}</p>
                  <p className="font-semibold">{t.titre}</p>
                  {retard && <p className="text-sm font-semibold text-[#8a5a00]">En retard depuis le {dateCourte(t.echeance)}</p>}
                </div>
                <label className="flex flex-col gap-1 text-xs text-encre-douce">
                  Responsable
                  <select value={etat.responsables[t.id] ?? ""} onChange={(e) => maj({ responsables: { ...etat.responsables, [t.id]: e.target.value } })} className="min-h-11 rounded-lg border border-trait bg-white px-2 text-base text-encre sm:text-sm">
                    <option value="">À nommer</option>
                    {etat.equipe.map((m) => <option key={m.id} value={m.id}>{m.nom}</option>)}
                  </select>
                </label>
                <div className="text-sm">
                  <p className="text-xs text-encre-douce">{t.jalon ? "Date" : "Du … au (échéance)"}</p>
                  <p className="font-semibold">{t.jalon ? dateCourte(t.echeance, true) : `${dateCourte(t.debut)} → ${dateCourte(t.echeance)}`}</p>
                </div>
                <label className="flex flex-col gap-1 text-xs text-encre-douce">
                  Statut
                  <select value={st} onChange={(e) => maj({ statuts: { ...etat.statuts, [t.id]: e.target.value as Statut } })} className="min-h-11 rounded-lg border border-trait bg-white px-2 text-base text-encre sm:text-sm">
                    {Object.entries(STATUTS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </label>
              </li>
            );
          })}
        </ul>
      </section>

      {/* 5. Équipe */}
      <section className="flex flex-col gap-3 rounded-2xl border border-trait bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold">Équipe projet</h2>
          <p className="text-xs text-encre-douce">Noms d&apos;exemple : remplacez-les par ceux de votre équipe.</p>
        </div>
        <ul className="grid gap-3 md:grid-cols-2">
          {etat.equipe.map((m) => (
            <li key={m.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2">
              <input aria-label="Nom" value={m.nom} onChange={(e) => maj({ equipe: etat.equipe.map((x) => (x.id === m.id ? { ...x, nom: e.target.value } : x)) })} className="min-h-11 rounded-lg border border-trait px-3 text-base sm:text-sm" />
              <select aria-label="Rôle" value={m.role} onChange={(e) => maj({ equipe: etat.equipe.map((x) => (x.id === m.id ? { ...x, role: e.target.value } : x)) })} className="min-h-11 rounded-lg border border-trait bg-white px-2 text-base sm:text-sm">
                {ROLES.map((r) => <option key={r}>{r}</option>)}
              </select>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={() => maj({ equipe: [...etat.equipe, { id: `m${Date.now()}`, nom: "Nouveau membre", role: "Commercial" }] })} className="min-h-11 rounded-lg border-[1.5px] border-marque px-4 text-sm font-semibold text-marine">
            Ajouter un membre
          </button>
          <button type="button" onClick={() => setEtat(nouvelEtat(etat.modeleId, jour))} className="min-h-11 rounded-lg px-4 text-sm font-semibold text-encre-douce underline">
            Réinitialiser ce projet
          </button>
        </div>
      </section>
    </div>
  );
}
