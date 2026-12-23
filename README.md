# IFRIK, front-end

Interface web de la démonstration IFRIK, branchée sur l'API du dépôt `ifrik-africa/backend` :

* **appli client** : inscription et connexion, dossier KYC (vérification d'identité), envoi d'un transfert entre le Tchad et le Cameroun avec devis en direct, consignes et justificatif de dépôt, paiement avec le portefeuille, code de retrait, suivi, reçu imprimable, notifications ;
* **portefeuille client** : ouverture avec code PIN, solde et relevé, envoi à un autre portefeuille, paiement marchand, confirmation des retraits proposés par un agent ;
* **guichet de l'agent** : encaissement d'un transfert en espèces, paiement au bénéficiaire avec le code de retrait, dépôt et retrait sur un portefeuille, UV et commissions ;
* **espace super partenaire** : tableau de bord du réseau, agents (création, UV, suspension), demandes d'UV des agents, UV et commissions ;
* **back-office** opérateur et admin : tableau de bord, file des dépôts à contrôler, registre des transferts et actions de statut, dossiers KYC, clients et portefeuilles, réseau d'agences et UV, demandes d'UV, marchands, barème des opérations, administration (comptes, corridors, points de collecte, options de réception, remise à zéro de la démo).

Les décisions sont dans `docs/adr/` : l'ADR 0001 (pile technique et architecture), l'ADR 0002 (écrans, parcours et thème Registre), l'ADR 0003 (connexion par Keycloak) et l'ADR 0004 (réseau d'agences, UV et portefeuille).

## Pile technique

* React 19, TypeScript 5.9, Vite 8.
* React Router 8 : routes, gardes par rôle (client, agent, super partenaire, opérateur, admin).
* oidc-client-ts : connexion par Keycloak (OpenID Connect, code et PKCE), renouvellement des jetons.
* TanStack Query 5 : cache des requêtes, relecture régulière des files et des statuts.
* openapi-fetch : appels typés vers `/api/v1`, schéma dans `src/api/schema.ts`.
* Thème « Registre » en CSS simple : variables, base, statuts et animations dans `src/styles`, un fichier CSS par composant.
* Vitest et jsdom pour les tests, ESLint pour le lint.

## Démarrer en local

1. Lancer le backend et son Keycloak (voir son README) : l'API écoute sur `http://localhost:8080`, en profil `demo`, et Keycloak sur `http://localhost:8081`.
2. Installer et lancer le front :

   ```powershell
   npm ci
   ```

   ```powershell
   npm run dev
   ```

L'application s'ouvre sur `http://localhost:5173`. Le serveur de développement relaie `/api` vers le backend : pas de réglage CORS à faire.

Pour une autre adresse de backend, copier `.env.example` en `.env` et changer `IFRIK_BACKEND_URL`. L'adresse de Keycloak se règle avec `VITE_OIDC_AUTHORITY` (realm `ifrik`) et `VITE_OIDC_CLIENT_ID` (client `ifrik-web`). Le fichier `.env` n'est jamais versionné.

## Avec Docker

```powershell
docker compose up -d --build
```

Le front est servi par nginx sur `http://localhost:3000` et relaie `/api` vers le backend de la machine (port 8080). En déploiement, la variable `IFRIK_BACKEND_URL` de l'image indique l'adresse du backend (par défaut `http://api:8080`, le service du docker compose du backend). L'adresse de Keycloak est fixée à la construction de l'image par les arguments `VITE_OIDC_AUTHORITY` et `VITE_OIDC_CLIENT_ID` ; l'adresse `/connexion/retour` du domaine publié doit être autorisée dans le client `ifrik-web`.

## Comptes de démonstration

Avec `VITE_DEMO_MODE=true`, la page de connexion affiche un badge « Démonstration » et les comptes du profil demo du backend :

| Compte | Identifiant | Rôle |
|---|---|---|
| Jean M. | `jean.m@demo.ifrik.test` | client, KYC validé, portefeuille au Cameroun |
| Marie K. | `marie.k@demo.ifrik.test` | client, portefeuille et marchand « Boutique Marie (démo) » |
| Amina D. | `amina.d@demo.ifrik.test` | client, KYC soumis |
| Super partenaire N'Djamena | `partenaire.ndjamena@demo.ifrik.test` | super partenaire, Tchad |
| Agent Moundou | `agent.moundou@demo.ifrik.test` | agent, Tchad |
| Super partenaire Douala | `partenaire.douala@demo.ifrik.test` | super partenaire, Cameroun |
| Agent Yaoundé | `agent.yaounde@demo.ifrik.test` | agent, Cameroun |
| Opérateur démo | `operateur@demo.ifrik.test` | opérateur |
| Admin démo | `admin@demo.ifrik.test` | admin |

Les mots de passe sont ceux du `.env` du backend (`IFRIK_DEMO_*_PASSWORD` ; agents et super partenaires : `IFRIK_DEMO_AGENT_PASSWORD`). Le code PIN des portefeuilles de démonstration est `IFRIK_DEMO_WALLET_PIN`. Toutes les données sont fictives.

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
| `src/auth` | connexion Keycloak, session, jetons d'accès et renouvellement |
| `src/components` | composants partagés rangés par rôle : `actions`, `forms`, `feedback`, `overlays`, `navigation`, `data`, `documents`, `transfer`, `ledger`, `status`, `brand` |
| `src/features` | un dossier par écran ou parcours : `auth`, `home`, `kyc`, `transfers`, `wallet`, `notifications`, `agent`, `partner`, `agency`, `backoffice`, `admin` |
| `src/layout` | gabarits client, réseau (agent et super partenaire) et back-office, rail, barre du haut |
| `src/styles` | variables, base, statuts et animations |
| `src/utils` | formats (montants, dates), libellés, petits hooks |

## Écrans

| Espace | Routes |
|---|---|
| Public | `/connexion`, `/connexion/retour`, `/inscription` |
| Client | `/`, `/kyc`, `/envoyer`, `/transferts`, `/transferts/:id`, `/transferts/:id/recu`, `/portefeuille`, `/portefeuille/envoyer`, `/portefeuille/payer`, `/notifications` |
| Guichet (agent) | `/guichet`, `/guichet/transferts`, `/guichet/portefeuilles`, `/guichet/uv`, `/guichet/commissions`, `/guichet/notifications` |
| Super partenaire | `/partenaire`, `/partenaire/agents`, `/partenaire/agents/:id`, `/partenaire/demandes`, `/partenaire/uv`, `/partenaire/commissions`, `/partenaire/notifications` |
| Back-office | `/bo`, `/bo/depots`, `/bo/transferts`, `/bo/transferts/:id`, `/bo/transferts/:id/recu`, `/bo/kyc`, `/bo/kyc/:id`, `/bo/clients`, `/bo/clients/:userId/portefeuille`, `/bo/reseau`, `/bo/reseau/:id`, `/bo/demandes-uv`, `/bo/marchands`, `/bo/bareme` |
| Administration | `/bo/admin/comptes`, `/bo/admin/corridors`, `/bo/admin/collecte`, `/bo/admin/reception`, `/bo/admin/demo` |
