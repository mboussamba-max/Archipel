# Archipel

**Le copilote qui cartographie, sécurise, optimise et pilote les PME, et leur montre les projets qu'elles n'avaient pas imaginés.**

Produit d'IDEAL Consulting (Libreville, Gabon) · © 2026 IDEAL Consulting. Tous droits réservés.

Archipel pose un diagnostic triple : **Boussole** (business), **Récif** (sécurité) et **Cartographe** (systèmes d'information). Il en tire l'**Indice Archipel** sur 100, met en place les premiers mécanismes de consolidation (les **4 Phares** : cartographié, sécurisé, optimisé, piloté) et détecte des opportunités avec **Horizon**.

## État du projet (méthode GPP)

| Phase | Semaines | État |
| --- | --- | --- |
| Cadrage | S1–S2 | Cahier des charges du MVP rédigé |
| Conception | S3–S6 | **En cours** : moteur de l'Indice, écrans, modèle de données |
| Réalisation | S7–S10 | À venir : connecteurs M365 / Google, agents IA, Neo4j |
| Recette et lancement | S11–S13 | À venir : 3 entreprises pilotes |

## Ce qui fonctionne déjà

- **Moteur de l'Indice** (`src/lib/indice.ts`) : grille v1 pondérée, explicable, couverte par des tests.
- **Référentiel du diagnostic** (`src/lib/referentiel.ts`) : 12 questions réparties sur les 3 îles, constats et actions rattachées aux Phares.
- **Écrans** : cockpit dirigeant (`/`), carte interactive (`/carte`), diagnostic express conversationnel (`/diagnostic`), opportunité Horizon (`/horizon`).
- **API** : `POST /api/diagnostic` valide les réponses (Zod) et renvoie l'Indice.
- **Modèle de données** PostgreSQL (Drizzle ORM) avec journal d'audit, migration initiale dans `drizzle/`.

## Démarrer sur un poste (mode réel)

```bash
npm install
npm run dev        # http://localhost:5001
```

Au premier lancement, Archipel demande l'entreprise et l'équipe, puis le diagnostic allume la carte vivante.
Les données sont enregistrées dans une base PostgreSQL embarquée, dans `donnees-clients/` : rien à installer,
et ce dossier n'est jamais poussé sur GitHub. Pour sauvegarder, copiez-le application arrêtée.

Mode démonstration (données fictives) : `NEXT_PUBLIC_ARCHIPEL_DEMO=1 npm run dev`.

Avec Docker (application, PostgreSQL 17, Neo4j 5) :

```bash
cp .env.example .env   # puis changer les mots de passe
docker compose up --build
```

Tests et sécurité :

```bash
npm test           # moteurs : Indice, planification, carte vivante, sons, sécurité
npm run audit      # doit afficher 0 vulnérabilité
```

Voir [SECURITY.md](SECURITY.md) pour les protections en place.

## Pile technique

Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · Drizzle ORM + PostgreSQL 17 (PGlite embarqué sur poste) · Neo4j 5 (carte en graphe) · Zod · Vitest · Docker. Les appels IA passeront par OmniRoute vers l'API Claude.

## Règles du dépôt

- **Aucune donnée client réelle** dans ce dépôt : uniquement des données fictives (`src/data/demo.ts`), utilisées en mode démonstration. La base du poste (`donnees-clients/`) et `exports/` sont ignorés par Git.
- Connecteurs en **lecture seule** : Archipel observe et recommande, il ne modifie rien chez le client.
- Statut jamais porté par la couleur seule ; contraste WCAG AA.

## Structure

```
src/
  app/            pages (cockpit, carte, diagnostic, horizon) et API
  components/     composants d'interface
  lib/            référentiel et moteur de l'Indice (+ tests)
  db/             schéma PostgreSQL (Drizzle)
  data/demo.ts    données de démonstration fictives
drizzle/          migrations SQL
```

---

© 2026 IDEAL Consulting · Libreville, Gabon · +241 74 66 45 65
