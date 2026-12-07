import { GardeAccueil } from "@/components/espace/GardeAccueil";
import { Entete, PiedDePage } from "@/components/Entete";
import { DiagnosticExpress } from "@/components/DiagnosticExpress";

export const metadata = { title: "Diagnostic express · Archipel" };

export default function PageDiagnostic() {
  return (
    <>
      <GardeAccueil />
      <Entete actif="/diagnostic" />
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6 sm:p-8">
        <div>
          <p className="surtitre">Diagnostic express</p>
          <h1 className="text-3xl font-extrabold">Votre carte en quelques minutes.</h1>
          <p className="mt-2 text-sm text-encre-douce">
            Une question à la fois. Vos réponses restent dans votre espace Archipel.
          </p>
        </div>
        <DiagnosticExpress />
        <PiedDePage note="Grille de l'Indice publiée et explicable" />
      </main>
    </>
  );
}
