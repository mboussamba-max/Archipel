/**
 * Archipel — moteur de l'Indice Archipel.
 * © 2026 IDEAL Consulting. Tous droits réservés.
 *
 * Règles (grille v1, publiée et explicable) :
 *  - le score d'une île est la moyenne pondérée des réponses de cette île ;
 *  - l'Indice global est la moyenne des trois îles, arrondie ;
 *  - une île sans réponse vaut 0 et est signalée comme incomplète ;
 *  - l'île prioritaire est celle au score le plus bas ;
 *  - les actions sont triées par gain décroissant, sans doublon de titre.
 */
import { QUESTIONS, type Action, type Ile, type Question } from "./referentiel";

export const VERSION_GRILLE = "v1";

/** Réponses : identifiant de question → identifiant d'option. */
export type Reponses = Record<string, string>;

export interface ScoreIle {
  ile: Ile;
  score: number;
  complete: boolean;
  repondues: number;
  total: number;
}

export interface Constat {
  ile: Ile;
  questionId: string;
  texte: string;
}

/** Action issue du diagnostic, rattachée au point (question) qu'elle traite. */
export type ActionDiagnostic = Action & { ile: Ile; questionId: string };

export interface ResultatIndice {
  version: string;
  global: number;
  iles: Record<Ile, ScoreIle>;
  prioritaire: Ile;
  constats: Constat[];
  actions: ActionDiagnostic[];
}

const ORDRE: Ile[] = ["boussole", "recif", "cartographe"];

export function niveau(score: number): "priorité" | "à consolider" | "stable" | "solide" {
  if (score < 50) return "priorité";
  if (score < 65) return "à consolider";
  if (score < 80) return "stable";
  return "solide";
}

export function calculerIndice(reponses: Reponses, questions: Question[] = QUESTIONS): ResultatIndice {
  const constats: Constat[] = [];
  const actions = new Map<string, ActionDiagnostic>();
  const iles = {} as Record<Ile, ScoreIle>;

  for (const ile of ORDRE) {
    const qs = questions.filter((q) => q.ile === ile);
    let somme = 0;
    let poids = 0;
    let repondues = 0;

    for (const q of qs) {
      const option = q.options.find((o) => o.id === reponses[q.id]);
      if (!option) continue;
      repondues++;
      somme += option.score * q.poids;
      poids += q.poids;
      if (option.constat) constats.push({ ile, questionId: q.id, texte: option.constat });
      if (option.action) {
        const existante = actions.get(option.action.titre);
        if (!existante || existante.gain < option.action.gain) {
          actions.set(option.action.titre, { ...option.action, ile, questionId: q.id });
        }
      }
    }

    iles[ile] = {
      ile,
      score: poids === 0 ? 0 : Math.round(somme / poids),
      complete: repondues === qs.length,
      repondues,
      total: qs.length,
    };
  }

  const global = Math.round(ORDRE.reduce((s, i) => s + iles[i].score, 0) / ORDRE.length);
  const prioritaire = ORDRE.reduce((min, i) => (iles[i].score < iles[min].score ? i : min), ORDRE[0]);

  return {
    version: VERSION_GRILLE,
    global,
    iles,
    prioritaire,
    constats,
    actions: [...actions.values()].sort((a, b) => b.gain - a.gain),
  };
}

/** Les trois priorités affichées au dirigeant : île prioritaire d'abord, puis par gain. */
export function troisPriorites(r: ResultatIndice) {
  return [...r.actions]
    .sort((a, b) => Number(b.ile === r.prioritaire) - Number(a.ile === r.prioritaire) || b.gain - a.gain)
    .slice(0, 3);
}
