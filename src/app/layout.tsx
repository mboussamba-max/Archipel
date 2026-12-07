import type { Metadata } from "next";
import "@fontsource/montserrat/400.css";
import "@fontsource/montserrat/500.css";
import "@fontsource/montserrat/600.css";
import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "./globals.css";
import { Synchro } from "@/components/espace/Synchro";

export const metadata: Metadata = {
  title: "Archipel · IDEAL Consulting",
  description:
    "Diagnostic triple business, sécurité et systèmes d'information pour les PME. © IDEAL Consulting.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className="h-full antialiased">
      <body className="flex min-h-full flex-col font-sans">
        <Synchro />
        {children}
      </body>
    </html>
  );
}
