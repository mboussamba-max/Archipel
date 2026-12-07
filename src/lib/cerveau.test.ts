import { describe, expect, it } from "vitest";
import { REPONSES_DEMO } from "@/data/demo";
import { calculerIndice } from "./indice";
import { QUESTIONS } from "./referentiel";
import { SYNAPSES, construireCerveau, etatDe, gainPotentiel, pouls, simuler } from "./cerveau";

describe("carte vivante", () => {
  it("crée un neurone par point du diagnostic", () => {
    const c = construireCerveau(REPONSES_DEMO);
    expect(c.neurones).toHaveLength(QUESTIONS.length);
  });

  it("classe les états : force ≥ 70, vigilance ≥ 50, risque en dessous", () => {
    expect(etatDe(100)).toBe("force");
    expect(etatDe(70)).toBe("force");
    expect(etatDe(55)).toBe("vigilance");
    expect(etatDe(30)).toBe("risque");
    expect(etatDe(null)).toBe("inconnu");
  });

  it("relie uniquement des neurones existants", () => {
    const ids = new Set(QUESTIONS.map((q) => q.id));
    for (const [a, b] of SYNAPSES) {
      expect(ids.has(a) && ids.has(b)).toBe(true);
    }
  });

  it("simule une action : le point devient une force et l'Indice monte", () => {
    const c = construireCerveau(REPONSES_DEMO);
    const risque = c.neurones.find((n) => n.etat === "risque")!;
    const apres = construireCerveau(simuler(REPONSES_DEMO, [risque.id]));
    expect(apres.neurones.find((n) => n.id === risque.id)!.etat).toBe("force");
    expect(apres.indice.global).toBeGreaterThan(c.indice.global);
    expect(gainPotentiel(REPONSES_DEMO, risque.id)).toBe(apres.indice.global - c.indice.global);
  });

  it("ne modifie pas les réponses d'origine pendant la simulation", () => {
    const copie = { ...REPONSES_DEMO };
    simuler(REPONSES_DEMO, ["r-mfa", "c-licences"]);
    expect(REPONSES_DEMO).toEqual(copie);
  });

  it("traiter tous les points mène l'Indice à 100", () => {
    const tout = simuler({}, QUESTIONS.map((q) => q.id));
    expect(calculerIndice(tout).global).toBe(100);
  });

  it("met les risques en tête du pouls", () => {
    const p = pouls(construireCerveau(REPONSES_DEMO));
    expect(p[0].etat).toBe("risque");
    expect(p.at(-1)!.etat).toBe("force");
  });
});

describe("lien carte ↔ plan", () => {
  it("chaque risque de la carte a sa tâche dans le plan de consolidation", async () => {
    const { modeleDepuisDiagnostic, idTacheAction } = await import("./modeles");
    const c = construireCerveau(REPONSES_DEMO);
    const ids = new Set(modeleDepuisDiagnostic(c.indice).taches.map((t) => t.id));
    for (const n of c.neurones.filter((x) => x.etat === "risque")) expect(ids.has(idTacheAction(n.id))).toBe(true);
  });

  it("une action marquée faite fait passer le point au vert et monter l'Indice réel", async () => {
    const { reponsesVivantes, nouvelEtat, changerAction } = await import("./projetStore");
    const etat = { ...nouvelEtat("plan-consolidation", "2026-12-07"), reponsesInitiales: REPONSES_DEMO };
    const avant = construireCerveau(reponsesVivantes(etat));
    const apres = construireCerveau(reponsesVivantes(changerAction(etat, "r-mfa", { statut: "fait" })));
    expect(avant.neurones.find((n) => n.id === "r-mfa")!.etat).toBe("risque");
    expect(apres.neurones.find((n) => n.id === "r-mfa")!.etat).toBe("force");
    expect(apres.indice.global).toBeGreaterThan(avant.indice.global);
    // une action seulement lancée ne change pas encore l'Indice
    const lancee = construireCerveau(reponsesVivantes(changerAction(etat, "r-mfa", { statut: "en_cours" })));
    expect(lancee.indice.global).toBe(avant.indice.global);
  });
});
