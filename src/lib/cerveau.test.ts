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
