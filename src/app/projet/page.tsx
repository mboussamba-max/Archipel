import { GardeAccueil } from "@/components/espace/GardeAccueil";
import { Entete, PiedDePage } from "@/components/Entete";
import { GestionProjet } from "@/components/projet/GestionProjet";

export const metadata = { title: "Projet · Archipel" };

export default function PageProjet() {
  return (
    <>
      <GardeAccueil />
      <Entete actif="/projet" />
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-6 sm:p-8">
        <div>
          <p className="surtitre">Mise en œuvre</p>
          <h1 className="text-3xl font-extrabold">Du plan à l&apos;action.</h1>
          <p className="mt-2 max-w-3xl text-sm text-encre-douce">
            Fixez les dates de début et de fin : Archipel répartit les tâches, calcule les échéances et suit
            l&apos;avancement. Nommez le chef de projet et un responsable par tâche.
          </p>
        </div>
        <GestionProjet />
        <PiedDePage note="Projet enregistré sur ce poste" />
      </main>
    </>
  );
}
