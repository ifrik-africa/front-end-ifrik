# 0001. Stack et architecture du front-end IFRIK

**Status**: Accepted
**Date**: 2026-12-18
**Mode**: ARCHITECTURE
**Périmètre**: front-end web uniquement (appli client et back-office). L'API est le dépôt `ifrik-africa/backend`.
**Source**: Cahier des charges fonctionnel IFRIK v1.0 du 11 novembre 2026, ADR 0001 et 0002 du backend.

## Summary

Le front IFRIK est une seule application **React 19** écrite en **TypeScript**, construite avec **Vite**. Elle regroupe l'appli client et le back-office, séparés par des routes et des gardes par rôle. Les données viennent uniquement de l'**API REST** du backend (`/api/v1`), appelée par un client typé (**openapi-fetch**) et mise en cache par **TanStack Query**. Le style suit la direction **Registre** choisie par le client, en CSS simple, un fichier par composant. En production, les fichiers construits sont servis par **nginx**, qui relaie `/api` vers le backend.

## Context

* Le backend expose déjà tout le métier : comptes et rôles, KYC, transferts, justificatifs, notifications, back-office et administration. Le front ne calcule rien de métier : il affiche ce que l'API renvoie et envoie les actions.
* Trois rôles : client, opérateur, admin. Le client ne voit que ses propres données ; l'opérateur et l'admin passent par le back-office.
* Les actions qui changent un statut exigent la `version` lue ; la création d'un transfert et l'envoi d'un justificatif utilisent l'en-tête `Idempotency-Key`.
* Les erreurs arrivent au format Problem Details avec un `code` stable et, pour les formulaires, une liste `errors` par champ.
* Le client a choisi la direction visuelle « Registre » (papeterie, cachets, registre numéroté).

## Decision

* **Une seule application** React + TypeScript + Vite, même pile que `ifrik-africa/frontend-app`.
* **Routes** avec React Router : espace public (connexion, inscription), espace client, back-office sous `/bo`, administration sous `/bo/admin`. Une garde renvoie vers la connexion sans session et vers son propre espace en cas de mauvais rôle.
* **Appels API** par openapi-fetch, un fichier par domaine dans `src/api`. Le jeton d'accès est ajouté à chaque appel et renouvelé 30 secondes avant son expiration, une seule demande à la fois.
* **Cache** TanStack Query : pas de nouvel essai sur les erreurs 4xx, relecture toutes les 30 secondes des files du back-office, du tableau de bord, des notifications et des transferts en cours.
* **Session** gardée dans le `localStorage` et partagée entre les onglets ; une session expirée renvoie à la connexion.
* **Un code gère un module** : un composant par fichier, son CSS à côté, les écrans dans `src/features`.

## Organisation

| Dossier | Rôle |
|---|---|
| `src/api` | appels, types, erreurs, clés du cache |
| `src/app` | routeur, gardes, cache |
| `src/auth` | session et jetons |
| `src/components/<rôle>` | composants partagés : actions, forms, feedback, overlays, navigation, data, documents, transfer, status, brand |
| `src/features/<écran>` | écrans et parcours |
| `src/layout` | gabarits client et back-office |
| `src/styles` | variables, base, statuts, animations |
| `src/utils` | formats, libellés, hooks |

## Rationale

* Une seule application évite de dupliquer la session, le client API et le thème entre client et back-office.
* Le client typé suit le schéma de l'API : un changement de contrat se voit à la compilation.
* TanStack Query gère le cache, les états de chargement et la relecture sans code maison.
* Le CSS simple garde le thème Registre lisible et modifiable sans outil supplémentaire.

## Consequences

* Le front dépend du contrat de l'API : après un changement côté backend, régénérer les types (`npm run api:types`) et relancer `npm run build`.
* Les montants, frais et statuts affichés viennent toujours du backend ; le front ne fait que les formater (XAF, dates en français).
* Le badge « Démonstration » et les comptes de démo ne s'affichent qu'avec `VITE_DEMO_MODE=true`.

## Exécution et déploiement

* Développement : `npm run dev`, relais `/api` vers `IFRIK_BACKEND_URL` (par défaut `http://localhost:8080`).
* Docker : construction Node, puis image nginx. `IFRIK_BACKEND_URL` indique l'adresse du backend au démarrage.
* CI : le workflow manuel `Publish frontend image` lance le lint, les tests et la construction, puis publie l'image sur GHCR, comme celui du backend.
