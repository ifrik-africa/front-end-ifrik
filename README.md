# IFRIK, front-end

Interface web de la démonstration IFRIK, branchée sur l'API du dépôt `ifrik-africa/backend` :

* **appli client** : inscription et connexion, dossier KYC (vérification d'identité), envoi d'un transfert entre le Tchad et le Cameroun avec devis en direct, consignes et justificatif de dépôt, paiement avec le portefeuille, code de retrait, suivi, reçu imprimable, notifications ;
* **portefeuille client** : ouverture avec code PIN, solde et relevé, envoi à un autre portefeuille, paiement marchand, confirmation des retraits proposés par un agent ;
* **guichet de l'agent** : nouvelle demande de transfert (fiche client, contrôle d'identité, formulaire, impression, encaissement), suivi des demandes, paiement au bénéficiaire avec le code de retrait, dépôt et retrait sur un portefeuille, UV et commissions ;
* **espace super partenaire** : tableau de bord du réseau, agents (création, UV, suspension), demandes d'UV des agents, approbation des dossiers KYC s'il est habilité, UV et commissions ;
* **back-office** opérateur et admin : tableau de bord, file des dépôts à contrôler, registre des transferts et autorisation des décaissements, dossiers KYC, clients et portefeuilles, réseau d'agences (UV, habilitations), demandes d'UV, marchands, barème des opérations, administration (comptes, corridors, points de collecte, options de réception, remise à zéro de la démo).

Les décisions sont dans `docs/adr/` : l'ADR 0001 (pile technique et architecture), l'ADR 0002 (écrans, parcours et thème Registre), l'ADR 0003 (connexion par Keycloak), l'ADR 0004 (réseau d'agences, UV et portefeuille) et l'ADR 0005 (guichet : fiche client, KYC manuel et demande de transfert).

## Pile technique

* React 19, TypeScript 5.9, Vite 8.
* React Router 8 : routes, gardes par rôle (client, agent, super partenaire, opérateur, admin).
* oidc-client-ts : connexion par Keycloak (OpenID Connect, code et PKCE), renouvellement des jetons.
* TanStack Query 5 : cache des requêtes, relecture régulière des files et des statuts.
* openapi-fetch : appels typés vers `/api/v1`, schéma dans `src/api/schema.ts`.
* Thème « Registre » en CSS simple : variables, base, statuts et animations dans `src/styles`, un fichier CSS par composant.
* Vitest et jsdom pour les tests, ESLint pour le lint.

## Démarrer en local

1. Lancer le backend et son Keycloak (voir son README) : l'API écoute sur `http://localhost:8080`, en profil `demo`, et Keycloak sur `http://localhost:8081`. Le guichet demande un backend à partir de la migration V11 (branche `feat/keycloak-mobile-money`).
2. Installer et lancer le front :

   ```powershell
   npm ci
   ```

   ```powershell
   npm run dev
   ```

L'application s'ouvre sur `http://localhost:5173`. Le serveur de développement relaie `/api` vers le backend : pas de réglage CORS à faire.

Pour une autre adresse de backend, copier `.env.example` en `.env` et changer `IFRIK_BACKEND_URL`. L'adresse de Keycloak se règle avec `VITE_OIDC_AUTHORITY` (realm `ifrik`) et `VITE_OIDC_CLIENT_ID` (client `ifrik-web`) ; vide, c'est la machine qui sert la page, sur le port 8081. Le fichier `.env` n'est jamais versionné.

## Avec Docker

```powershell
docker compose up -d --build
```

Le front est servi par nginx sur `http://localhost:3000` (et `http://<adresse-de-la-machine>:3000` depuis un autre appareil). Il relaie `/api` vers le backend de la machine (port 8080) et cherche Keycloak sur la machine qui sert la page, port 8081. Les adresses se donnent au démarrage du conteneur (voir « Mise en ligne ») : pas besoin de reconstruire l'image.

## Mise en ligne

La même image sert partout, y compris celle publiée par l'action GitHub « Publish frontend image ». Deux variables du conteneur :

| Variable | Rôle | Valeur |
|---|---|---|
| `IFRIK_KEYCLOAK_PUBLIC_URL` | adresse publique de Keycloak | la même que `IFRIK_KEYCLOAK_PUBLIC_URL` du backend, par exemple `https://auth.example.com` ; vide : la machine qui sert la page, port 8081 |
| `IFRIK_BACKEND_URL` | API vers laquelle nginx relaie `/api` | `http://api:8080` (valeur par défaut) quand le front est dans le réseau Docker du backend, sinon l'adresse de l'API, par exemple `https://api.example.com` |

Exemple, front lancé dans le réseau Docker du backend (`backend_default` quand le backend est dans un dossier `backend`) :

```powershell
docker run -d --name ifrik-web --network backend_default -p 3000:80 -e IFRIK_KEYCLOAK_PUBLIC_URL=https://auth.example.com ghcr.io/ifrik-africa/front-end-ifrik:latest
```

Front et backend se déploient ensemble : l'encaissement au guichet envoie le montant compté, attendu à partir de la migration V11 du backend.

Côté backend, pour chaque adresse où le front est publié (par exemple `https://ifrik.example.com`) :

1. Keycloak : ajouter `https://ifrik.example.com/*` aux « Valid redirect URIs » du client `ifrik-web`, « Web origins » restant à `+`. Sans cela, Keycloak répond « Paramètre invalide : redirect_uri ».
2. API : rien à régler quand `/api` passe par le relais du front, qui transmet l'adresse vue par le navigateur (`X-Forwarded-Host`, `X-Forwarded-Proto`), y compris derrière un proxy HTTPS. Si `IFRIK_BACKEND_URL` vise une API sur un autre domaine, ajouter l'adresse du front à `IFRIK_CORS_ALLOWED_ORIGINS`.

Sans HTTPS (adresse IP, démonstration sur un réseau local) :

* le front fonctionne : hors HTTPS, le navigateur ne fournit pas l'empreinte SHA-256 de la connexion, les identifiants aléatoires ni le presse-papiers ; le front les remplace (`src/utils/webCrypto.ts`, bouton « Copier ») ;
* Keycloak doit être joignable à l'adresse de la machine : dans le backend, `IFRIK_KEYCLOAK_PUBLIC_URL=http://<adresse>:8081` et le port 8081 ouvert (il est publié sur `127.0.0.1` par défaut) ;
* sur une adresse publique, Keycloak exige le HTTPS (réglage « Require SSL » du realm `ifrik`) ;
* les mots de passe circulent en clair : le HTTPS reste obligatoire avant d'ouvrir le service à de vrais clients.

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
| `src/utils` | formats (montants, dates), libellés, petits hooks, compléments de chiffrement hors HTTPS |

## Écrans

| Espace | Routes |
|---|---|
| Public | `/connexion`, `/connexion/retour`, `/inscription` |
| Client | `/`, `/kyc`, `/envoyer`, `/transferts`, `/transferts/:id`, `/transferts/:id/recu`, `/portefeuille`, `/portefeuille/envoyer`, `/portefeuille/payer`, `/notifications` |
| Guichet (agent) | `/guichet`, `/guichet/nouvelle-demande`, `/guichet/demandes`, `/guichet/demandes/:reference`, `/guichet/clients`, `/guichet/clients/nouveau`, `/guichet/clients/:id`, `/guichet/transferts`, `/guichet/portefeuilles`, `/guichet/uv`, `/guichet/commissions`, `/guichet/notifications` |
| Super partenaire | `/partenaire`, `/partenaire/agents`, `/partenaire/agents/:id`, `/partenaire/demandes`, `/partenaire/kyc`, `/partenaire/kyc/:id`, `/partenaire/uv`, `/partenaire/commissions`, `/partenaire/notifications` |
| Back-office | `/bo`, `/bo/depots`, `/bo/transferts`, `/bo/transferts/:id`, `/bo/transferts/:id/recu`, `/bo/kyc`, `/bo/kyc/:id`, `/bo/clients`, `/bo/clients/:userId/portefeuille`, `/bo/reseau`, `/bo/reseau/:id`, `/bo/demandes-uv`, `/bo/marchands`, `/bo/bareme` |
| Administration | `/bo/admin/comptes`, `/bo/admin/corridors`, `/bo/admin/collecte`, `/bo/admin/reception`, `/bo/admin/demo` |
