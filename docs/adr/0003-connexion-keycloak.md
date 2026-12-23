# 0003. Connexion par Keycloak

**Status**: Accepted
**Date**: 2026-12-23
**Mode**: ARCHITECTURE
**Périmètre**: connexion, session et jetons du front-end. Remplace la partie « jeton d'accès » de l'ADR 0001 et la ligne « Connexion, inscription » de l'ADR 0002.
**Source**: ADR 0003 du backend (identité Keycloak), branche `feat/keycloak-mobile-money` fusionnée le 22 décembre 2026.

## Summary

Le backend ne délivre plus de jetons lui-même : les comptes sont gérés par **Keycloak** (realm `ifrik`) et l'API ne fait que vérifier le jeton reçu. Le front passe donc par la page de connexion de Keycloak (OpenID Connect, code d'autorisation avec PKCE), avec la bibliothèque **oidc-client-ts**. L'inscription reste un formulaire du front, envoyé à `POST /auth/register`, puis le client se connecte par Keycloak.

## Parcours

| Étape | Route | Détail |
|---|---|---|
| Connexion | `/connexion` | bouton vers Keycloak ; en démonstration, un clic sur un compte préremplit l'identifiant |
| Retour de Keycloak | `/connexion/retour` | échange du code contre les jetons, lecture du profil `GET /me`, envoi vers l'espace du rôle |
| Inscription | `/inscription` | `POST /auth/register`, puis connexion par Keycloak |
| Déconnexion | bouton de la barre du haut | fin de session côté Keycloak et retour à `/connexion` |

Espace d'arrivée selon le rôle : client `/`, agent `/guichet`, super partenaire `/partenaire`, opérateur et admin `/bo`.

## Jetons

* Client Keycloak `ifrik-web` : public, PKCE obligatoire, pas de secret dans le front.
* Les jetons sont gardés dans le `localStorage` : la session est la même dans tous les onglets.
* Le jeton d'accès est ajouté à chaque appel ; il est renouvelé 30 secondes avant son expiration avec le jeton de rafraîchissement (`src/auth/tokens.ts`).
* Keycloak n'accepte chaque jeton de rafraîchissement qu'une fois : un verrou du navigateur (`ifrik.renew`) fait qu'un seul onglet renouvelle à la fois, les autres relisent le jeton neuf. Sans verrou (page hors HTTPS), un onglet dont le renouvellement est refusé relit d'abord le jeton enregistré par un autre onglet avant de fermer la session.
* Une réponse 401 de l'API ferme la session et renvoie à la connexion.

## Sans HTTPS

Hors HTTPS et hors `localhost`, le navigateur ne fournit ni `crypto.subtle` (empreinte SHA-256 du code PKCE), ni `crypto.randomUUID` (clés d'idempotence des opérations), ni le verrou entre onglets, ni `navigator.clipboard`. `src/utils/webCrypto.ts` calcule SHA-256 et les UUID quand ils manquent, et le bouton « Copier » passe par une zone de texte temporaire. En HTTPS, ce sont les fonctions du navigateur qui servent.

## Configuration

| Réglage | Rôle | Valeur locale |
|---|---|---|
| `IFRIK_KEYCLOAK_PUBLIC_URL` (conteneur) | adresse de Keycloak, lue au démarrage par `/config.js` | vide |
| `VITE_OIDC_AUTHORITY` (construction) | adresse du realm quand le conteneur ne la donne pas | vide |
| `VITE_OIDC_CLIENT_ID` (construction) | client Keycloak | `ifrik-web` |

Ordre de lecture (`src/auth/keycloak.ts`) : `IFRIK_KEYCLOAK_PUBLIC_URL` du conteneur, puis `VITE_OIDC_AUTHORITY`, sinon la machine qui sert la page sur le port 8081 (réglage par défaut du backend). L'adresse peut être donnée seule (`https://auth.example.com`) ou avec le realm (`…/realms/ifrik`). Une seule image sert donc sur toutes les adresses, sans reconstruction. Elle doit être la même que `IFRIK_KEYCLOAK_PUBLIC_URL` du backend, qui fixe l'émetteur des jetons vérifié par l'API.

## Consequences

* L'adresse de retour `/connexion/retour` doit figurer dans les adresses autorisées du client `ifrik-web` pour chaque domaine où le front est publié.
* Le relais `/api` de nginx transmet l'adresse vue par le navigateur (`X-Forwarded-Host`, `X-Forwarded-Proto`) : avec le réglage `forward-headers-strategy` du backend, les envois du front restent du même site, sans liste CORS à tenir.
* La page de connexion est celle de Keycloak : son habillage se règle côté Keycloak (thème du realm), pas dans ce dépôt.
