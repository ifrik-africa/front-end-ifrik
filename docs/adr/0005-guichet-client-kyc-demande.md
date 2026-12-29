# 0005. Guichet : fiche client, KYC manuel et demande de transfert

**Status**: Accepted
**Date**: 2026-12-29
**Mode**: FEATURE
**Périmètre**: guichet de l'agent, approbation des dossiers KYC, autorisation du décaissement, habilitations des agences.
**Source**: retours de recette de l'espace agent, ADR 0006 du backend (guichet de l'agent), branche `feat/keycloak-mobile-money`, migration V11.

## Summary

Un client sans compte vient au guichet avec sa pièce d'identité et ses espèces. L'agent retrouve ou crée sa fiche, contrôle son identité, saisit la demande de transfert, l'imprime et la fait signer, puis encaisse le total. IFRIK autorise ensuite le décaissement : avant cette autorisation, aucune agence ne peut payer le bénéficiaire. « Nouvelle demande de transfert » est la première action de l'accueil du guichet, visible sans défiler sur un téléphone.

## Parcours de l'agent

| Étape | Route | API |
|---|---|---|
| Rechercher ou créer un client | `/guichet/clients`, `/guichet/clients/nouveau` | `GET` et `POST /agent/clients` |
| Fiche, photos de la carte, contrôle d'identité | `/guichet/clients/:id` | `/agent/clients/{id}`, `/documents`, `/kyc-check` |
| Formulaire de transfert, frais et total | `/guichet/nouvelle-demande` | `/agent/transfer-requests/quote`, `POST /agent/transfer-requests` |
| Impression, encaissement, suivi | `/guichet/demandes/:reference` | `/agent/transfer-requests/{reference}`, `/form`, `/agent/transfers/{reference}/cash-in` |
| Retrouver une demande | `/guichet/demandes` | `GET /agent/transfer-requests` |
| Payer le bénéficiaire | `/guichet/transferts` | `/agent/transfers/{reference}`, `/cash-out` |

* **Recherche d'un client** : téléphone ou numéro de carte exact parmi tous les clients d'IFRIK ; par nom, parmi les clients de l'agence. Les espaces d'un numéro sont retirés avant l'appel.
* **Identité** : la demande s'ouvre quand l'identité est validée et la carte encore valable. Sinon, l'écran dit ce qui manque et mène à la fiche.
* **Photos** : allégées sur l'appareil avant l'envoi. Une fois jointe, la pièce ne se rouvre plus au guichet.
* **Montants** : les frais et le total viennent du devis de l'API. Le total affiché part avec la demande (`expectedTotalXaf`) et une clé d'idempotence.
* **Impression** : le PDF vient de l'API. Le premier est l'original, les suivants portent « DUPLICATA » ; chaque impression est journalisée.
* **Encaissement** : l'agent saisit le montant compté. L'écran signale ce qui manque ou dépasse ; l'API n'accepte que le total exact (`receivedXaf`).
* **Transfert créé en ligne** : il s'encaisse avec sa référence dans « Transferts en espèces ». « Demandes de transfert » ne liste que les demandes saisies au guichet.

## Habilitations

| Habilitation | Agence | Effet |
|---|---|---|
| `CASH_COLLECTION` | agent | confirmer l'encaissement d'un transfert |
| `KYC_APPROVAL` | super partenaire | décider sur les dossiers contrôlés par ses agents (`/partenaire/kyc`) |

* L'admin les donne et les retire sur la fiche de l'agence (`/bo/reseau/:id`) ; l'opérateur les voit sans les modifier.
* La personne qui a contrôlé l'identité ne décide pas sur le dossier.
* Une agence non habilitée voit une explication à la place du formulaire d'encaissement.

## Statuts de la demande

| Statut | Libellé au guichet |
|---|---|
| `PENDING_DEPOSIT` | Demande émise, non encaissée |
| `PROOF_SUBMITTED` | Justificatif de dépôt à vérifier |
| `DEPOSIT_TO_COMPLETE` | Dépôt à compléter |
| `DEPOSIT_CONFIRMED` | Encaissée, décaissement en attente d'autorisation |
| `PROCESSING` | Décaissement autorisé |
| `PAID` | Payée |
| `CANCELLED`, `REJECTED` | Annulée, Rejetée |

## Back-office

* Tableau de bord : alerte « décaissement(s) à autoriser », qui ouvre la liste filtrée.
* Transfert : origine (en ligne ou au guichet), agence, motif, montant compté ; l'action « Autoriser le décaissement » demande une confirmation.
* Dossier KYC : agence, auteur, date et remarque du contrôle au guichet ; une carte expirée est signalée.

## Téléphone

* Les tableaux deviennent des fiches : intitulé à gauche (`data-label`), valeur à droite, statut ou action en haut à droite (`corner`).
* Après un envoi refusé, l'écran revient au premier champ à corriger.

## Consequences

* Le front demande un backend à partir de la migration V11. Les deux se déploient ensemble : l'encaissement envoie maintenant le montant compté.
* Les montants s'affichent en FCFA ; les champs de l'API gardent leur suffixe `Xaf`.
* Hors de l'API à ce jour : reçu d'encaissement avec son propre numéro, déclaration d'un écart de caisse, annulation d'une demande par l'agent.
