# Sécurité d'Archipel

© 2026 IDEAL Consulting

Archipel manipule des informations sensibles sur les entreprises : risques de sécurité, dépendances, équipe. Voici les protections en place et les règles à respecter.

## Données

- **Sur le poste** : les données sont enregistrées dans une base PostgreSQL embarquée, dans `donnees-clients/`. Ce dossier est réservé à l'utilisateur du poste (droits 700) et **exclu de Git** : il n'est jamais poussé sur GitHub.
- **En serveur** (Docker) : PostgreSQL 17 dans un volume Docker, mot de passe obligatoire dans `.env` (jamais commité).
- **Aucune donnée client réelle dans le dépôt** : le code ne contient que des données fictives (`src/data/demo.ts`), utilisées seulement en mode démonstration.
- **Sauvegarde** : copier le dossier `donnees-clients/` application arrêtée.

## Réseau

- L'application n'écoute que sur **127.0.0.1** (`npm run dev`, `npm start`, Docker) : elle n'est pas visible depuis le réseau local.
- Les API refusent tout hôte autre que le poste (`localhost`, `127.0.0.1`, `::1`), ce qui bloque le DNS rebinding. Pour un accès réseau volontaire, listez les noms autorisés dans `ARCHIPEL_HOTES` et placez l'application derrière un proxy HTTPS avec authentification.

## Application

- **Anti-CSRF** : toute écriture exige l'origine d'Archipel et un corps JSON ; une requête venue d'un autre site est refusée.
- **Validation** : chaque entrée est validée (Zod), avec des tailles maximales (2 Mo pour l'espace, 20 ko pour un diagnostic) ; seules les clés `archipel.*` sont acceptées.
- **En-têtes HTTP** : politique de sécurité du contenu stricte (aucun script, police ou appel externe), interdiction d'affichage dans un cadre (anti-clickjacking), `nosniff`, `Referrer-Policy`, `Permissions-Policy` (caméra, micro, localisation, paiement coupés), `Cross-Origin-Opener-Policy`, HSTS, en-tête `X-Powered-By` retiré, API jamais mise en cache.
- **Erreurs** : les messages renvoyés ne révèlent aucun détail interne ; les détails restent dans les journaux du serveur.
- **Conteneur** : image de production sans privilèges (utilisateur non root), ports publiés sur 127.0.0.1 uniquement.

## Dépendances

- `npm run audit` doit afficher **0 vulnérabilité** avant chaque livraison.
- L'outil de migration `drizzle-kit` embarque un ancien `esbuild` vulnérable : une surcharge (`overrides` dans `package.json`) impose une version corrigée.

## Limites connues (prochaines étapes)

- Pas encore de comptes utilisateurs : l'accès est celui de la session du poste. L'authentification (comptes, rôles dirigeant / référent / consultant, double authentification) arrive avec le mode multi-utilisateur.
- La politique de contenu autorise les scripts en ligne générés par Next.js ; un passage aux nonces est prévu avec l'authentification.

## Signaler une faille

Contactez IDEAL Consulting au +241 74 66 45 65. Merci de ne pas publier la faille avant sa correction.
