// Libellés affichés pour les valeurs de l'API (le backend renvoie des codes, le front choisit le texte)
import type {
  AgencyPermission,
  AgencyStatus,
  AgencyType,
  Availability,
  CollectionChannel,
  DepositProofStatus,
  KycState,
  PayoutMethod,
  PinStatus,
  Role,
  TimelineEntry,
  TransferChannel,
  TransferStatus,
  UvOperationType,
  UvRequestStatus,
  WalletStatus,
  WithdrawalStatus,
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

/** demande saisie au guichet : mêmes statuts que le transfert, avec les mots de l'agence */
export const REQUEST_STATUS: Record<TransferStatus, string> = {
  PENDING_DEPOSIT: 'Demande émise, non encaissée',
  PROOF_SUBMITTED: 'Justificatif de dépôt à vérifier',
  DEPOSIT_TO_COMPLETE: 'Dépôt à compléter',
  DEPOSIT_CONFIRMED: "Encaissée, décaissement en attente d'autorisation",
  PROCESSING: 'Décaissement autorisé',
  PAID: 'Payée',
  CANCELLED: 'Annulée',
  REJECTED: 'Rejetée',
}

/** puces des listes : le statut complet ne tient pas sur un téléphone */
export const REQUEST_STATUS_SHORT: Record<TransferStatus, string> = {
  ...REQUEST_STATUS,
  DEPOSIT_CONFIRMED: 'Encaissée, à autoriser',
}

export const TRANSFER_CHANNEL: Record<TransferChannel, string> = {
  ONLINE: 'En ligne, par le client',
  COUNTER: "Au guichet d'une agence",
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
  SUPER_PARTNER: 'Super partenaire',
  AGENT: 'Agent',
  ADMIN: 'Admin',
}

/** opérations du grand livre (relevés du portefeuille, des agences et des commissions) */
export const UV_OPERATION: Record<UvOperationType, string> = {
  ISSUE: "Vente d'UV par IFRIK",
  SUPPLY: 'Approvisionnement en UV',
  RETURN: "Retour d'UV",
  CASH_IN: "Encaissement d'un transfert",
  CASH_OUT: "Paiement d'un transfert",
  DEPOSIT: "Dépôt d'espèces",
  WITHDRAWAL: "Retrait d'espèces",
  P2P: 'Envoi entre portefeuilles',
  MERCHANT_PAYMENT: 'Paiement marchand',
  TRANSFER_PAYMENT: "Paiement d'un transfert IFRIK",
  FEE: 'Frais',
  TAX: 'Taxe',
  COMMISSION: 'Commission',
  COMMISSION_PAYOUT: 'Commissions converties en UV',
}

export const AGENCY_TYPE: Record<AgencyType, string> = {
  SUPER_PARTNER: 'Super partenaire',
  AGENT: 'Agent',
}

export const AGENCY_STATUS: Record<AgencyStatus, string> = {
  ACTIVE: 'Active',
  SUSPENDED: 'Suspendue',
}

/** droits donnés à une agence par l'admin IFRIK */
export const AGENCY_PERMISSION: Record<AgencyPermission, string> = {
  KYC_APPROVAL: 'Décider des dossiers KYC de ses agents',
  CASH_COLLECTION: "Confirmer l'encaissement des transferts",
}

export const UV_REQUEST_STATUS: Record<UvRequestStatus, string> = {
  PENDING: 'En attente',
  APPROVED: 'Acceptée',
  REJECTED: 'Refusée',
}

export const WALLET_STATUS: Record<WalletStatus, string> = {
  ACTIVE: 'Actif',
  SUSPENDED: 'Suspendu',
}

export const PIN_STATUS: Record<PinStatus, string> = {
  SET: 'Défini',
  BLOCKED: 'Bloqué',
  TO_CHOOSE: 'À choisir',
}

export const WITHDRAWAL_STATUS: Record<WithdrawalStatus, string> = {
  PENDING: 'À confirmer',
  CONFIRMED: 'Confirmé',
  REFUSED: 'Refusé',
  EXPIRED: 'Expiré',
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

/** mêmes consentements, recueillis par l'agent auprès du client présent au guichet */
export const CONSENT_AT_DESK: Record<string, string> = {
  DATA_PROCESSING: 'Le client accepte le traitement de ses données personnelles pour la vérification de son identité.',
  TERMS_OF_SERVICE: "Le client accepte les conditions d'utilisation du service IFRIK.",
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
    case 'FORM_PRINTED':
      return 'Demande imprimée'
    case 'STATUS_CHANGED':
      return e.toStatus ? TRANSFER_STATUS[e.toStatus] : 'Changement de statut'
  }
}

/** auteur d'une entrée : YOU, IFRIK (client) ; CLIENT, STAFF, AGENCY, SYSTEM (back-office) */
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
    case 'AGENCY':
      return 'Agence IFRIK'
    case 'SYSTEM':
      return 'Système'
    default:
      return actor
  }
}
