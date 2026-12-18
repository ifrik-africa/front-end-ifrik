// Libellés affichés pour les valeurs de l'API (le backend renvoie des codes, le front choisit le texte)
import type {
  Availability,
  CollectionChannel,
  DepositProofStatus,
  KycState,
  PayoutMethod,
  Role,
  TimelineEntry,
  TransferStatus,
} from '../api/types'

const COUNTRIES: Record<string, string> = { TD: 'Tchad', CM: 'Cameroun' }

export function countryLabel(code: string): string {
  return COUNTRIES[code] ?? code
}

export const TRANSFER_STATUS: Record<TransferStatus, string> = {
  PENDING_DEPOSIT: 'En attente de dépôt',
  PROOF_SUBMITTED: 'Justificatif soumis',
  DEPOSIT_TO_COMPLETE: 'Dépôt à compléter',
  DEPOSIT_CONFIRMED: 'Dépôt confirmé',
  PROCESSING: 'En traitement',
  PAID: 'Payé',
  CANCELLED: 'Annulé',
  REJECTED: 'Rejeté',
}

export const KYC_STATUS: Record<KycState, string> = {
  NOT_SUBMITTED: 'Non soumis',
  DRAFT: 'Brouillon',
  SUBMITTED: 'Soumis',
  COMPLEMENT_REQUESTED: 'Complément demandé',
  VALIDATED: 'Validé',
  REJECTED: 'Rejeté',
}

export const PROOF_STATUS: Record<DepositProofStatus, string> = {
  SUBMITTED: 'En attente',
  ACCEPTED: 'Accepté',
  REFUSED: 'Refusé',
}

export const PAYOUT_METHOD: Record<PayoutMethod, string> = {
  BANK_TRANSFER: 'Virement bancaire',
  CASH_PICKUP: 'Retrait en espèces',
  MOBILE_MONEY: 'Mobile Money',
}

export const CHANNEL: Record<CollectionChannel, string> = {
  BANK: 'Banque',
  PARTNER: 'Point partenaire',
  MOBILE_MONEY: 'Mobile Money',
}

export const ROLE: Record<Role, string> = {
  CLIENT: 'Client',
  OPERATOR: 'Opérateur',
  ADMIN: 'Admin',
}

export const AVAILABILITY: Record<Availability, string> = {
  AVAILABLE: 'Disponible',
  COMING_SOON: 'À venir',
}

/** coordonnées du bénéficiaire (payoutDetails) et des points de collecte (details) */
export const DETAIL_FIELD: Record<string, string> = {
  bankName: 'Banque',
  accountName: 'Titulaire',
  accountNumber: 'N° de compte',
  payoutPointId: 'Point de retrait',
  payoutPointName: 'Point de retrait',
  payoutPointCity: 'Ville',
  operator: 'Opérateur',
  operatorLabel: 'Opérateur',
  walletPhone: 'Téléphone Mobile Money',
  address: 'Adresse',
  openingHours: 'Horaires',
}

export const CONSENT: Record<string, string> = {
  DATA_PROCESSING: "J'accepte le traitement de mes données personnelles pour la vérification de mon identité.",
  TERMS_OF_SERVICE: "J'accepte les conditions d'utilisation du service IFRIK.",
}

/** libellé d'une entrée de la chronologie d'un transfert */
export function timelineLabel(e: TimelineEntry): string {
  switch (e.type) {
    case 'CREATED':
      return 'Transfert créé'
    case 'PROOF_SUBMITTED':
      return 'Justificatif envoyé'
    case 'PROOF_ACCEPTED':
      return 'Justificatif accepté'
    case 'PROOF_REFUSED':
      return 'Justificatif refusé'
    case 'NOTE':
      return 'Note interne'
    case 'STATUS_CHANGED':
      return e.toStatus ? TRANSFER_STATUS[e.toStatus] : 'Changement de statut'
  }
}

/** auteur d'une entrée : YOU, IFRIK (client) ; CLIENT, STAFF, SYSTEM (back-office) */
export function actorLabel(actor: string, actorName?: string | null): string {
  if (actorName) return actorName
  switch (actor) {
    case 'YOU':
      return 'Vous'
    case 'IFRIK':
      return 'IFRIK'
    case 'CLIENT':
      return 'Client'
    case 'STAFF':
      return 'Opérateur'
    case 'SYSTEM':
      return 'Système'
    default:
      return actor
  }
}
