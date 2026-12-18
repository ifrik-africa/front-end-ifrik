# 0002. Écrans, parcours et thème Registre

**Status**: Accepted
**Date**: 2026-12-18
**Mode**: FEATURE
**Périmètre**: écrans de l'appli client et du back-office, libellés des statuts, thème visuel.
**Source**: Cahier des charges fonctionnel IFRIK v1.0, ADR 0002 du backend (cycles de statuts), direction « Registre » choisie par le client.

## Summary

Chaque écran correspond à un usage du cahier des charges et à un groupe d'endpoints de l'API. Le client suit trois parcours : vérifier son identité, envoyer un transfert, suivre ses transferts. L'opérateur contrôle les dépôts, fait avancer les transferts et décide sur les dossiers KYC ; l'admin règle en plus les comptes, les corridors et la démo. Le tout est habillé avec le thème « Registre » : registre numéroté, cachets de statut, chaîne de garde du transfert.

## Parcours client

| Écran | Route | API |
|---|---|---|
| Connexion, inscription | `/connexion`, `/inscription` | `/auth/login`, `/auth/register` |
| Accueil | `/` | `/me`, `/kyc/me`, `/transfers` |
| Dossier KYC | `/kyc` | `GET` et `PUT /kyc/me`, `/kyc/me/documents`, `/kyc/me/submit` |
| Nouveau transfert | `/envoyer` | `/corridors`, `/transfers/quote`, `POST /transfers` |
| Mes transferts | `/transferts` | `GET /transfers` |
| Suivi d'un transfert | `/transferts/:id` | `/transfers/{id}`, `/deposit-instructions`, `/deposit-proofs`, `/cancel` |
| Reçu | `/transferts/:id/recu` | `/transfers/{id}/receipt` |
| Notifications | `/notifications` | `/notifications` |

* **KYC** : le formulaire s'enregistre en brouillon, les pièces recto et verso partent dès leur choix, la soumission n'est possible qu'avec les champs obligatoires, les pièces et les consentements. Un dossier soumis ou validé s'affiche en lecture seule.
* **Nouveau transfert** : quatre étapes (montant, bénéficiaire, vérification, dépôt). Le devis se recalcule pendant la saisie ; si l'API répond `QUOTE_CHANGED`, le nouveau devis remplace l'ancien avant confirmation.
* **Dépôt** : les consignes de dépôt sont signalées comme fictives ; le justificatif (JPEG, PNG ou PDF, 5 Mo au plus) part avec une clé d'idempotence.

## Back-office

| Écran | Route | Rôle |
|---|---|---|
| Tableau de bord | `/bo` | opérateur, admin |
| Dépôts à contrôler | `/bo/depots` | opérateur, admin |
| Registre des transferts | `/bo/transferts`, `/bo/transferts/:id` | opérateur, admin |
| Dossiers KYC | `/bo/kyc`, `/bo/kyc/:id` | opérateur, admin |
| Clients | `/bo/clients` | opérateur, admin |
| Administration | `/bo/admin/...` | admin |

* Les actions proposées sur un transfert sont celles que l'API déclare possibles ; chaque action envoie la `version` lue. En cas de `VERSION_CONFLICT`, l'écran prévient et relit la donnée.
* Refuser, rejeter, annuler ou demander un complément demande un motif.

## Statuts

| Transfert | Libellé |
|---|---|
| `PENDING_DEPOSIT` | En attente de dépôt |
| `PROOF_SUBMITTED` | Justificatif soumis |
| `DEPOSIT_TO_COMPLETE` | Dépôt à compléter |
| `DEPOSIT_CONFIRMED` | Dépôt confirmé |
| `PROCESSING` | En traitement |
| `PAID` | Payé |
| `CANCELLED` | Annulé |
| `REJECTED` | Rejeté |

| KYC | Libellé |
|---|---|
| `NOT_SUBMITTED` | Non soumis |
| `DRAFT` | Brouillon |
| `SUBMITTED` | Soumis |
| `COMPLEMENT_REQUESTED` | Complément demandé |
| `VALIDATED` | Validé |
| `REJECTED` | Rejeté |

Le backend renvoie les codes ; les libellés sont dans `src/utils/labels.ts` et les couleurs dans `src/styles/statuts.css`.

## Thème Registre

* Couleurs de la charte : brun foncé `#3B2416`, brun `#644936`, or `#FBD033`, blanc cassé. Variables dans `src/styles/variables.css`.
* Polices : Atkinson Hyperlegible Next pour le texte, Atkinson Hyperlegible Mono pour les montants et références, Barlow Condensed pour les cachets.
* Signes du registre : numéro court du transfert en gros avec la référence complète dessous, cachets « Émis », « Reçu », « Vérifié », « En paiement », « Payé », chaîne de garde du transfert (enregistré, dépôt, vérification, mise en paiement, payé au bénéficiaire).
* Animations légères dans `src/styles/animations.css` (apparition, cachet, attente) ; elles sont coupées quand le système demande moins de mouvement.

## Consequences

* Un nouveau statut côté backend demande d'ajouter son libellé et sa couleur, sinon le code brut s'affiche.
* Les écrans restent utilisables sur mobile : les files de traitement passent en fiches, le récapitulatif du transfert quitte la colonne fixe.
