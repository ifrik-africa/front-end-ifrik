# 0004. Réseau d'agences, UV et portefeuille client

**Status**: Accepted
**Date**: 2026-12-23
**Mode**: FEATURE
**Périmètre**: écrans du guichet (agent), de l'espace super partenaire, du portefeuille client et du back-office réseau.
**Source**: ADR 0004 du backend (agences et UV), branche `feat/keycloak-mobile-money` fusionnée le 22 décembre 2026.

## Summary

Le backend ajoute un réseau à trois niveaux : IFRIK vend des UV (1 UV = 1 XAF) aux super partenaires, qui les donnent à leurs agents. L'agent sert les clients au guichet : dépôt et retrait d'espèces sur le portefeuille, encaissement d'un transfert en espèces, paiement d'un transfert avec le code de retrait. Le client a un portefeuille protégé par un code PIN : solde, relevé, envoi à un autre portefeuille, paiement marchand, paiement d'un transfert. Chaque opération suit un barème par pays et verse une commission à l'agent et à son super partenaire. Les écrans reprennent les composants du thème Registre : arrêté des compteurs, registre, cachets.

## Guichet de l'agent

| Écran | Route | API |
|---|---|---|
| Accueil | `/guichet` | `/agency/me`, `/agency/uv-operations` |
| Transferts en espèces | `/guichet/transferts` | `/agent/transfers/{reference}`, `/cash-in`, `/cash-out` |
| Portefeuilles clients | `/guichet/portefeuilles` | `/agent/wallets/lookup`, `/deposits`, `/withdrawals` |
| Mes UV | `/guichet/uv` | `/agency/uv-operations`, `/agency/uv-requests`, `/agency/uv-returns`, `PATCH /agency/me` |
| Commissions | `/guichet/commissions` | `/agency/commissions`, `/agency/commission-payouts` |

* **Encaissement** : l'agent reçoit les espèces, son solde UV baisse du même montant et le transfert passe en « Dépôt confirmé ».
* **Paiement** : le bénéficiaire donne son code de retrait à 8 chiffres ; après 5 essais faux, le code est bloqué.
* **Retrait du portefeuille** : l'agent propose le retrait, le client le confirme avec son code PIN dans les 5 minutes.

## Espace super partenaire

| Écran | Route | API |
|---|---|---|
| Tableau de bord | `/partenaire` | `/agency/me`, `/super-partner/agents`, `/super-partner/uv-requests` |
| Agents | `/partenaire/agents`, `/partenaire/agents/:id` | `/super-partner/agents`, `/uv-operations`, `/super-partner/uv-supplies` |
| Demandes d'UV | `/partenaire/demandes` | `/super-partner/uv-requests`, `/approve`, `/reject` |
| Mes UV, commissions | `/partenaire/uv`, `/partenaire/commissions` | mêmes appels que l'agent |

## Portefeuille client

| Écran | Route | API |
|---|---|---|
| Mon portefeuille | `/portefeuille` | `/wallet`, `/wallet/operations`, `/wallet/withdrawals`, `/wallet/pin` |
| Envoyer | `/portefeuille/envoyer` | `/wallet/transfers/quote`, `/wallet/transfers` |
| Payer un marchand | `/portefeuille/payer` | `/wallet/payments/quote`, `/wallet/payments` |
| Payer un transfert | `/transferts/:id` | `/wallet/ifrik-transfers/{transferId}/pay` |

* Le portefeuille s'ouvre une fois l'identité vérifiée, avec un code PIN à 5 chiffres. Trois codes faux bloquent le PIN ; l'écran affiche les essais restants.
* Chaque paiement montre d'abord le devis (montant, frais, taxe, total) puis demande le code PIN. Les envois partent avec une clé d'idempotence.
* La page d'un transfert affiche le code de retrait à transmettre au bénéficiaire.

## Back-office

| Écran | Route | Rôle |
|---|---|---|
| Agences et UV | `/bo/reseau`, `/bo/reseau/:id` | opérateur, admin ; création et suspension d'un super partenaire : admin |
| Demandes d'UV | `/bo/demandes-uv` | opérateur, admin |
| Portefeuille d'un client | `/bo/clients/:userId/portefeuille` | opérateur, admin |
| Marchands | `/bo/marchands` | opérateur, admin ; création et activation : admin |
| Barème des opérations | `/bo/bareme` | opérateur, admin ; modification : admin |

## Statuts

| Agence | Libellé |
|---|---|
| `ACTIVE` | Active |
| `SUSPENDED` | Suspendue |

| Demande d'UV | Libellé |
|---|---|
| `PENDING` | En attente |
| `APPROVED` | Acceptée |
| `REJECTED` | Refusée |

| Portefeuille, PIN, retrait | Libellé |
|---|---|
| `ACTIVE`, `SUSPENDED` | Actif, Suspendu |
| `TO_CHOOSE`, `SET`, `BLOCKED` | À choisir, Défini, Bloqué |
| `PENDING`, `CONFIRMED`, `REFUSED`, `EXPIRED` | À confirmer, Confirmé, Refusé, Expiré |

Les libellés sont dans `src/utils/labels.ts`, les couleurs dans `src/styles/statuts.css`.

## Consequences

* Les montants sont saisis en XAF entiers ; les taux du barème sont saisis en pourcentage et envoyés en points de base.
* Les demandes en attente sont relues toutes les minutes pour le compteur du menu ; les retraits à confirmer, toutes les 10 secondes.
