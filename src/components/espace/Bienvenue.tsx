"use client";

/**
 * Accueil : l'entreprise et son équipe, avant le premier diagnostic.
 * © 2026 IDEAL Consulting.
 */
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ROLES } from "@/lib/modeles";
import { aUnDiagnostic, enregistrerEntreprise, hydrater, lireEntreprise, lireEquipe, type Membre } from "@/lib/projetStore";

const SECTEURS = ["BTP", "Commerce et distribution", "Logistique et transport", "Énergie", "Services", "Industrie", "Santé", "Finance", "Autre"];

export function Bienvenue() {
  const router = useRouter();
  const [pret, setPret] = useState(false);
  const [premiereFois, setPremiereFois] = useState(true);
  const [nom, setNom] = useState("");
  const [secteur, setSecteur] = useState(SECTEURS[0]);
  const [dirigeant, setDirigeant] = useState("");
  const [equipe, setEquipe] = useState<Membre[]>([]);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    void hydrater().then(() => {
      const e = lireEntreprise();
      if (e) {
        setPremiereFois(false);
        setNom(e.nom);
        setSecteur(e.secteur);
        setDirigeant(e.dirigeant);
      }
      setEquipe(lireEquipe().filter((m) => m.id !== "dirigeant"));
      setPret(true);
    });
  }, []);

  const ajouter = () => setEquipe((q) => [...q, { id: `m${Date.now()}`, nom: "", role: "Référent IT" }]);
  const changer = (id: string, p: Partial<Membre>) => setEquipe((q) => q.map((m) => (m.id === id ? { ...m, ...p } : m)));
  const retirer = (id: string) => setEquipe((q) => q.filter((m) => m.id !== id));

  const valider = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nom.trim() || !dirigeant.trim()) {
      setErreur("Indiquez au moins le nom de l'entreprise et le vôtre.");
      return;
    }
    // le dirigeant est le premier membre et, par défaut, le chef de projet
    const membres: Membre[] = [
      { id: "dirigeant", nom: dirigeant.trim(), role: "Chef de projet" },
      ...equipe.filter((m) => m.nom.trim()).map((m) => ({ ...m, nom: m.nom.trim() })),
    ];
    enregistrerEntreprise({ nom: nom.trim(), secteur, dirigeant: dirigeant.trim() }, membres);
    router.push(aUnDiagnostic() ? "/" : "/diagnostic");
  };

  if (!pret) return <p className="text-sm text-encre-douce">Chargement…</p>;

  const champ = "min-h-11 w-full min-w-0 rounded-lg border border-trait bg-white px-3 text-base";
  return (
    <form onSubmit={valider} className="flex flex-col gap-6">
      <section className="flex flex-col gap-4 rounded-2xl border border-trait bg-white p-6">
        <h2 className="text-xl font-bold">Votre entreprise</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-sm font-semibold sm:col-span-2">
            Nom de l&apos;entreprise
            <input value={nom} onChange={(e) => setNom(e.target.value)} className={`${champ} font-normal`} autoComplete="organization" required />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            Secteur
            <select value={secteur} onChange={(e) => setSecteur(e.target.value)} className={`${champ} font-normal`}>
              {SECTEURS.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            Votre nom (dirigeant)
            <input value={dirigeant} onChange={(e) => setDirigeant(e.target.value)} className={`${champ} font-normal`} autoComplete="name" required />
          </label>
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-2xl border border-trait bg-white p-6">
        <div>
          <h2 className="text-xl font-bold">Votre équipe</h2>
          <p className="text-sm text-encre-douce">Les personnes à qui Archipel pourra confier des actions. Vous êtes chef de projet par défaut ; vous pourrez tout modifier ensuite.</p>
        </div>
        {equipe.length === 0 && <p className="rounded-lg bg-papier p-4 text-sm text-encre-douce">Aucun membre pour l&apos;instant.</p>}
        <ul className="flex flex-col gap-3">
          {equipe.map((m) => (
            <li key={m.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-2">
              <input aria-label="Nom du membre" placeholder="Nom et prénom" value={m.nom} onChange={(e) => changer(m.id, { nom: e.target.value })} className={champ} />
              <select aria-label="Rôle" value={m.role} onChange={(e) => changer(m.id, { role: e.target.value })} className={champ}>
                {ROLES.map((r) => <option key={r}>{r}</option>)}
              </select>
              <button type="button" onClick={() => retirer(m.id)} aria-label={`Retirer ${m.nom || "ce membre"}`} className="min-h-11 rounded-lg px-3 text-sm font-semibold text-encre-douce underline">
                Retirer
              </button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={ajouter} className="min-h-11 self-start rounded-lg border-[1.5px] border-marque px-4 text-sm font-semibold text-marine">
          Ajouter un membre
        </button>
      </section>

      {erreur && <p role="alert" className="rounded-lg bg-[#fff1ec] p-3 text-sm font-semibold text-[#a3381c]">{erreur}</p>}
      <button type="submit" className="min-h-12 self-start rounded-lg bg-marque px-6 text-base font-bold text-papier hover:bg-marine">
        {premiereFois ? "Enregistrer et faire mon diagnostic" : "Enregistrer"}
      </button>
      <p className="text-xs text-encre-douce">Vos données restent sur ce poste, dans la base locale d&apos;Archipel. Elles ne sont jamais envoyées sur GitHub.</p>
    </form>
  );
}
