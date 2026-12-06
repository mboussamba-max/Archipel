import { describe, expect, it } from "vitest";
import { calculerIndice, niveau, troisPriorites } from "./indice";
import { QUESTIONS } from "./referentiel";

const meilleures = Object.fromEntries(
  QUESTIONS.map((q) => [q.id, [...q.options].sort((a, b) => b.score - a.score)[0].id]),
);
const pires = Object.fromEntries(
  QUESTIONS.map((q) => [q.id, [...q.options].sort((a, b) => a.score - b.score)[0].id]),
);

describe("calculerIndice", () => {
  it("donne 100 partout quand toutes les réponses sont les meilleures", () => {
    const r = calculerIndice(meilleures);
    expect(r.global).toBe(100);
    expect(r.constats).toHaveLength(0);
    expect(r.actions).toHaveLength(0);
    expect(Object.values(r.iles).every((i) => i.complete)).toBe(true);
  });

  it("produit constats et actions triées par gain avec les pires réponses", () => {
    const r = calculerIndice(pires);
    expect(r.global).toBeLessThan(30);
    expect(r.constats.length).toBeGreaterThan(5);
    const gains = r.actions.map((a) => a.gain);
    expect(gains).toEqual([...gains].sort((a, b) => b - a));
  });

  it("pondère les questions au sein d'une île", () => {
    // r-mfa (poids 3) à 100, r-sauvegardes (poids 3) à 0 → 50 sur ces deux questions
    const r = calculerIndice({ "r-mfa": "tous", "r-sauvegardes": "aucune" });
    expect(r.iles.recif.score).toBe(50);
    expect(r.iles.recif.complete).toBe(false);
  });

  it("vaut 0 pour une île sans réponse et la désigne comme prioritaire", () => {
    const r = calculerIndice({ "b-marges": "oui" });
    expect(r.iles.recif.score).toBe(0);
    expect(r.iles.boussole.score).toBe(100);
    expect(r.prioritaire).toBe("recif");
  });

  it("ignore une option inconnue", () => {
    const r = calculerIndice({ "r-mfa": "inexistante" });
    expect(r.iles.recif.repondues).toBe(0);
  });

  it("ne duplique pas une action et garde le gain le plus élevé", () => {
    const r = calculerIndice({ ...meilleures, "r-mfa": "aucun" });
    const mfa = r.actions.filter((a) => a.titre.includes("double authentification"));
    expect(mfa).toHaveLength(1);
    expect(mfa[0].gain).toBe(12);
  });
});

describe("troisPriorites", () => {
  it("met l'île prioritaire en tête et limite à trois actions", () => {
    const r = calculerIndice({ ...meilleures, "r-mfa": "certains", "b-marges": "non", "c-licences": "sais-pas", "r-departs": "parfois" });
    const p = troisPriorites(r);
    expect(p).toHaveLength(3);
    expect(p[0].ile).toBe(r.prioritaire);
  });
});

describe("niveau", () => {
  it("classe les scores", () => {
    expect(niveau(44)).toBe("priorité");
    expect(niveau(58)).toBe("à consolider");
    expect(niveau(70)).toBe("stable");
    expect(niveau(90)).toBe("solide");
  });
});
