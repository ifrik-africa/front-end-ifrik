# IFRIK, front-end

Interface web de la démonstration IFRIK, branchée sur l'API du dépôt `ifrik-africa/backend` :

* **appli client** : inscription et connexion, dossier KYC (vérification d'identité), envoi d'un transfert entre le Tchad et le Cameroun avec devis en direct, consignes et justificatif de dépôt, suivi, reçu imprimable, notifications ;
* **back-office** opérateur et admin : tableau de bord, file des dépôts à contrôler, registre des transferts et actions de statut, dossiers KYC, clients, administration (comptes, corridors, points de collecte, options de réception, remise à zéro de la démo).

Les décisions sont dans `docs/adr/` : l'ADR 0001 (pile technique et architecture) et l'ADR 0002 (écrans, parcours et thème Registre).

## Pile technique

* React 19, TypeScript 5.9, Vite 8.
* React Router 8 : routes, gardes par rôle (client, opérateur, admin).
* TanStack Query 5 : cache des requêtes, relecture régulière des files et des statuts.
* openapi-fetch : appels typés vers `/api/v1`, schéma dans `src/api/schema.ts`.
* Thème « Registre » en CSS simple : variables, base, statuts et animations dans `src/styles`, un fichier CSS par composant.
* Vitest et jsdom pour les tests, ESLint pour le lint.

## Démarrer en local

1. Lancer le backend (voir son README) : l'API écoute sur `http://localhost:8080`, en profil `demo`.
2. Installer et lancer le front :

   ```powershell
   npm ci
   ```

   ```powershell
   npm run dev
   ```

L'application s'ouvre sur `http://localhost:5173`. Le serveur de développement relaie `/api` vers le backend : pas de réglage CORS à faire.

Pour une autre adresse de backend, copier `.env.example` en `.env` et changer `IFRIK_BACKEND_URL`. Le fichier `.env` n'est jamais versionné.

## Avec Docker

```powershell
docker compose up -d --build
```

Le front est servi par nginx sur `http://localhost:3000` et relaie `/api` vers le backend de la machine (port 8080). En déploiement, la variable `IFRIK_BACKEND_URL` de l'image indique l'adresse du backend (par défaut `http://api:8080`, le service du docker compose du backend).

## Comptes de démonstration

Avec `VITE_DEMO_MODE=true`, la page de connexion affiche un badge « Démonstration » et les comptes du profil demo du backend :

| Compte | Identifiant | Rôle |
|---|---|---|
| Jean M. | `jean.m@demo.ifrik.test` | client, KYC validé |
| Amina D. | `amina.d@demo.ifrik.test` | client, KYC soumis |
| Opérateur démo | `operateur@demo.ifrik.test` | opérateur |
| Admin démo | `admin@demo.ifrik.test` | admin |

Les mots de passe sont ceux du `.env` du backend (`IFRIK_DEMO_*_PASSWORD`). Toutes les données sont fictives.

## Commandes

| Commande | Rôle |
|---|---|
| `npm run dev` | serveur de développement |
| `npm run build` | contrôle TypeScript puis construction dans `dist/` |
| `npm run lint` | ESLint |
| `npm test` | tests Vitest |
| `npm run preview` | aperçu de la construction |
| `npm run api:types` | régénère les types depuis `/v3/api-docs` du backend lancé |

## Organisation du code

| Dossier | Contenu |
|---|---|
| `src/api` | un fichier par domaine de l'API, erreurs Problem Details, clés du cache |
| `src/app` | routeur, gardes par rôle, cache des requêtes |
| `src/auth` | session, jetons d'accès et renouvellement |
| `src/components` | composants partagés rangés par rôle : `actions`, `forms`, `feedback`, `overlays`, `navigation`, `data`, `documents`, `transfer`, `status`, `brand` |
| `src/features` | un dossier par écran ou parcours : `auth`, `home`, `kyc`, `transfers`, `notifications`, `backoffice`, `admin` |
| `src/layout` | gabarits client et back-office, rail, barre du haut |
| `src/styles` | variables, base, statuts et animations |
| `src/utils` | formats (montants, dates), libellés, petits hooks |

## Écrans

| Espace | Routes |
|---|---|
| Public | `/connexion`, `/inscription` |
| Client | `/`, `/kyc`, `/envoyer`, `/transferts`, `/transferts/:id`, `/transferts/:id/recu`, `/notifications` |
| Back-office | `/bo`, `/bo/depots`, `/bo/transferts`, `/bo/transferts/:id`, `/bo/transferts/:id/recu`, `/bo/kyc`, `/bo/kyc/:id`, `/bo/clients` |
| Administration | `/bo/admin/comptes`, `/bo/admin/corridors`, `/bo/admin/collecte`, `/bo/admin/reception`, `/bo/admin/demo` |
