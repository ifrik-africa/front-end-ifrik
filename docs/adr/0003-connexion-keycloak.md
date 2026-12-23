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
* Keycloak n'accepte chaque jeton de rafraîchissement qu'une fois : un verrou du navigateur (`ifrik.renew`) fait qu'un seul onglet renouvelle à la fois, les autres relisent le jeton neuf.
* Une réponse 401 de l'API ferme la session et renvoie à la connexion.

## Configuration

| Variable | Rôle | Valeur locale |
|---|---|---|
| `VITE_OIDC_AUTHORITY` | adresse du realm | `http://localhost:8081/realms/ifrik` |
| `VITE_OIDC_CLIENT_ID` | client Keycloak | `ifrik-web` |

Ces variables sont lues à la construction : dans Docker, ce sont des arguments de l'image.

## Consequences

* L'adresse de retour `/connexion/retour` doit figurer dans les adresses autorisées du client `ifrik-web` pour chaque domaine où le front est publié.
* La page de connexion est celle de Keycloak : son habillage se règle côté Keycloak (thème du realm), pas dans ce dépôt.
