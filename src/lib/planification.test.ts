import { describe, expect, it } from "vitest";
import {
  ErreurPlanification,
  avancement,
  dateCourte,
  enRetard,
  joursOuvres,
  planifier,
  prochaineEcheance,
  type TacheModele,
} from "./planification";
import { MODELES } from "./modeles";

const SIMPLE: TacheModele[] = [
  { id: "a", titre: "Cadrer", phase: "Cadrage", poids: 1 },
  { id: "b", titre: "Construire", phase: "Réalisation", poids: 2, apres: ["a"] },
  { id: "c", titre: "Tester", phase: "Recette", poids: 1, apres: ["b"] },
  { id: "j", titre: "Lancement", phase: "Recette", poids: 0, apres: ["c"] },
];

describe("joursOuvres", () => {
  it("exclut samedis et dimanches", () => {
    // du lundi 7 au dimanche 13 décembre 2026
    expect(joursOuvres("2026-12-07", "2026-12-13")).toEqual([
      "2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11",
    ]);
  });
});

describe("planifier", () => {
  const plan = planifier(SIMPLE, "2026-12-07", "2027-01-01"); // 20 jours ouvrés

  it("commence au début et finit au plus tard à la date de fin", () => {
    expect(plan[0].debut).toBe("2026-12-07");
    for (const t of plan) expect(t.echeance <= "2027-01-01").toBe(true);
  });

  it("respecte les dépendances : une tâche démarre après la fin de ses prérequis", () => {
    const par = Object.fromEntries(plan.map((t) => [t.id, t]));
    expect(par.b.debut > par.a.echeance).toBe(true);
    expect(par.c.debut > par.b.echeance).toBe(true);
  });

  it("répartit selon les poids (Construire ≈ deux fois Cadrer)", () => {
    const duree = (id: string) => joursOuvres(plan.find((t) => t.id === id)!.debut, plan.find((t) => t.id === id)!.echeance).length;
    expect(duree("b")).toBeGreaterThanOrEqual(2 * duree("a") - 1);
  });

  it("place le jalon à la fin de sa dernière tâche, sans durée", () => {
    const j = plan.find((t) => t.id === "j")!;
    expect(j.jalon).toBe(true);
    expect(j.debut).toBe(j.echeance);
    expect(j.echeance).toBe(plan.find((t) => t.id === "c")!.echeance);
  });

  it("garde l'ordre du modèle, même si les dépendances sont déclarées dans le désordre", () => {
    const desordre = [SIMPLE[2], SIMPLE[0], SIMPLE[3], SIMPLE[1]];
    expect(planifier(desordre, "2026-12-07", "2027-01-01").map((t) => t.id)).toEqual(["c", "a", "j", "b"]);
  });

  it("donne au moins un jour à chaque tâche quand la fenêtre est courte", () => {
    const court = planifier(SIMPLE, "2026-12-07", "2026-12-08");
    for (const t of court) expect(t.echeance >= t.debut).toBe(true);
  });

  it("refuse des dates inversées, une fenêtre sans jour ouvré et une dépendance circulaire", () => {
    expect(() => planifier(SIMPLE, "2026-12-10", "2026-12-07")).toThrow(ErreurPlanification);
    expect(() => planifier(SIMPLE, "2026-12-12", "2026-12-13")).toThrow(ErreurPlanification);
    const cycle: TacheModele[] = [
      { id: "x", titre: "X", phase: "P", poids: 1, apres: ["y"] },
      { id: "y", titre: "Y", phase: "P", poids: 1, apres: ["x"] },
    ];
    expect(() => planifier(cycle, "2026-12-07", "2026-12-31")).toThrow(/circulaire/);
  });

  it("planifie chaque modèle fourni sans erreur", () => {
    for (const m of Object.values(MODELES)) {
      const p = planifier(m.taches, "2027-01-04", "2027-02-26");
      expect(p).toHaveLength(m.taches.length);
    }
  });
});

describe("suivi", () => {
  const plan = planifier(SIMPLE, "2026-12-07", "2027-01-01");

  it("calcule l'avancement pondéré (en cours = moitié)", () => {
    expect(avancement(plan, {})).toBe(0);
    expect(avancement(plan, { a: { statut: "fait" }, b: { statut: "en_cours" } })).toBe(50);
    expect(avancement(plan, { a: { statut: "fait" }, b: { statut: "fait" }, c: { statut: "fait" } })).toBe(100);
  });

  it("détecte un retard seulement si la tâche n'est pas faite", () => {
    const a = plan[0];
    expect(enRetard(a, "en_cours", "2027-01-15")).toBe(true);
    expect(enRetard(a, "fait", "2027-01-15")).toBe(false);
    expect(enRetard(a, "a_faire", a.echeance)).toBe(false);
  });

  it("trouve la prochaine échéance ouverte", () => {
    expect(prochaineEcheance(plan, { a: { statut: "fait" } }, "2026-12-07")?.id).toBe("b");
  });

  it("formate les dates en français", () => {
    expect(dateCourte("2026-12-07")).toBe("7 déc.");
    expect(dateCourte("2027-02-01", true)).toBe("1 févr. 2027");
  });
});

describe("modeleDepuisDiagnostic", () => {
  it("transforme les actions du diagnostic en plan planifiable, clos par une revue", async () => {
    const { calculerIndice } = await import("./indice");
    const { modeleDepuisDiagnostic } = await import("./modeles");
    const { REPONSES_DEMO } = await import("@/data/demo");
    const r = calculerIndice(REPONSES_DEMO);
    const m = modeleDepuisDiagnostic(r);
    expect(m.taches.length).toBe(r.actions.length + 2);
    const plan = planifier(m.taches, "2027-01-04", "2027-02-12");
    const revue = plan.find((t) => t.id === "revue")!;
    expect(revue.jalon).toBe(true);
    for (const t of plan) expect(t.echeance <= revue.echeance).toBe(true);
  });
});
