// Modèles de l'API IFRIK (repris des records Java du backend, module par module)

export type Uuid = string
/** Date et heure ISO 8601 (UTC) */
export type Instant = string
/** Date seule AAAA-MM-JJ */
export type LocalDate = string

// ---------- Commun

export type Role = 'CLIENT' | 'OPERATOR' | 'SUPER_PARTNER' | 'AGENT' | 'ADMIN'

export interface PageResponse<T> {
  items: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface FieldIssue {
  field: string
  code: string
  message: string
}

export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHENTICATED'
  | 'ACCESS_DENIED'
  | 'AGENCY_SUSPENDED'
  | 'AGENCY_NOT_AUTHORIZED'
  | 'KYC_NOT_VALIDATED'
  | 'KYC_EXPIRED'
  | 'RESOURCE_NOT_FOUND'
  | 'METHOD_NOT_ALLOWED'
  | 'NOT_ACCEPTABLE'
  | 'EMAIL_ALREADY_USED'
  | 'PHONE_ALREADY_USED'
  | 'VERSION_CONFLICT'
  | 'INVALID_STATUS_TRANSITION'
  | 'KYC_NOT_EDITABLE'
  | 'RECEIPT_NOT_AVAILABLE'
  | 'QUOTE_CHANGED'
  | 'CONFLICT'
  | 'KYC_INCOMPLETE'
  | 'SAME_COUNTRY'
  | 'CORRIDOR_NOT_AVAILABLE'
  | 'AMOUNT_OUT_OF_RANGE'
  | 'PAYOUT_METHOD_NOT_AVAILABLE'
  | 'REASON_REQUIRED'
  | 'IDEMPOTENCY_KEY_REUSED'
  | 'FILE_TOO_LARGE'
  | 'UNSUPPORTED_FILE_TYPE'
  | 'UNSUPPORTED_MEDIA_TYPE'
  | 'INSUFFICIENT_UV'
  | 'INSUFFICIENT_FUNDS'
  | 'LIMIT_EXCEEDED'
  | 'WALLET_NOT_ACTIVATED'
  | 'WALLET_SUSPENDED'
  | 'INVALID_PIN'
  | 'PIN_BLOCKED'
  | 'PIN_NOT_SET'
  | 'INVALID_PICKUP_CODE'
  | 'PICKUP_CODE_LOCKED'
  | 'RECEIVED_AMOUNT_MISMATCH'
  | 'IDENTITY_PROVIDER_UNAVAILABLE'
  | 'INTERNAL_ERROR'

/** Erreur au format Problem Details (RFC 9457) avec le code stable de l'API */
export interface ApiProblem {
  type?: string
  title?: string
  status: number
  detail?: string
  instance?: string
  code?: ErrorCode
  errors?: FieldIssue[]
  quote?: Quote
  /** code PIN incorrect : essais restants avant blocage */
  attemptsLeft?: number
  /** montant reçu refusé : total à encaisser */
  expectedXaf?: number
}

export interface VersionRequest {
  version: number
}

export interface DecisionRequest {
  version: number
  reason?: string
}

// ---------- Identité (connexion par Keycloak)

export interface RegisterRequest {
  firstNames: string
  lastName: string
  phone: string
  email: string
  password: string
}

/** compte créé : la connexion se fait ensuite sur Keycloak */
export interface RegisteredUser {
  id: Uuid
  displayName: string
  role: Role
}

/** profil gardé dans la session */
export interface AuthUser {
  id: Uuid
  displayName: string
  role: Role
}

export type KycStatus = 'DRAFT' | 'SUBMITTED' | 'COMPLEMENT_REQUESTED' | 'VALIDATED' | 'REJECTED'
/** « Non soumis » : le client n'a pas encore de dossier */
export type KycState = KycStatus | 'NOT_SUBMITTED'

export interface Me {
  id: Uuid
  email: string
  phone: string
  displayName: string
  role: Role
  /** rempli pour un client seulement */
  kycStatus: KycState | null
}

export interface UserSummary {
  id: Uuid
  /** vide pour un client créé au guichet */
  email: string | null
  phone: string
  displayName: string
  role: Role
  enabled: boolean
  createdAt: Instant
  version: number
}

export interface CreateOperatorRequest {
  email: string
  phone: string
  displayName: string
  password: string
}

export interface UpdateUserRequest {
  enabled: boolean
  version: number
}

// ---------- Référentiels (collection)

export type Availability = 'AVAILABLE' | 'COMING_SOON'
export type PayoutMethod = 'BANK_TRANSFER' | 'CASH_PICKUP' | 'MOBILE_MONEY'
export type CollectionChannel = 'BANK' | 'PARTNER' | 'MOBILE_MONEY'

export interface Country {
  code: string
  name: string
  phonePrefix: string
  currency: string
  active: boolean
}

export interface Corridor {
  id: Uuid
  originCountry: string
  destinationCountry: string
  /** points de base : 150 = 1,5 % */
  feeRateBp: number
  active: boolean
  version: number
}

export interface MobileOperator {
  code: string
  label: string
}

export interface PayoutPoint {
  id: Uuid
  country: string
  name: string
  city: string
  address: string
  active: boolean
}

export interface PayoutMethodOption {
  id: Uuid
  country: string
  method: PayoutMethod
  availability: Availability
  requiredFields: string[]
  operators: MobileOperator[]
  payoutPoints: PayoutPoint[]
  version: number
}

export interface CollectionPoint {
  id: Uuid
  country: string
  channel: CollectionChannel
  label: string
  details: Record<string, unknown>
  availability: Availability
  displayOrder: number
  demo: boolean
  demoNotice: string
  version: number
}

export interface DepositInstructions {
  country: string
  countryName: string
  points: CollectionPoint[]
  demo: boolean
  demoNotice: string
}

export interface QuoteRequest {
  originCountry: string
  destinationCountry: string
  amountXaf: number
}

export interface Quote {
  originCountry: string
  destinationCountry: string
  amountXaf: number
  feeRateBp: number
  feeXaf: number
  totalXaf: number
  indicative: boolean
}

export interface CorridorUpdateRequest {
  feeRateBp?: number
  active?: boolean
  version: number
}

export interface CollectionPointRequest {
  country: string
  channel: CollectionChannel
  label: string
  details?: Record<string, unknown>
  availability: Availability
  displayOrder?: number
  version?: number
}

export interface PayoutOptionUpdateRequest {
  availability?: Availability
  operators?: MobileOperator[]
  version: number
}

// ---------- KYC

export type KycSide = 'FRONT' | 'BACK'
export type KycAction = 'EDIT' | 'SUBMIT' | 'VALIDATE' | 'REQUEST_COMPLEMENT' | 'REJECT'

export interface ConsentAcceptance {
  code: string
  textVersion: string
}

export interface KycDraftRequest {
  profileType?: string
  lastName?: string
  firstNames?: string
  birthDate?: LocalDate
  nationality?: string
  residenceCountry?: string
  phone?: string
  email?: string
  addressLine?: string
  city?: string
  idType?: string
  idNumber?: string
  idIssueDate?: LocalDate
  idExpiryDate?: LocalDate
  acceptedConsents?: ConsentAcceptance[]
  version?: number
}

export interface KycDocument {
  id: Uuid
  side: KycSide
  fileId: Uuid
  originalName: string
  contentType: string
  sizeBytes: number
  uploadedAt: Instant
  replacedAt: Instant | null
}

export interface KycConsent {
  code: string
  textVersion: string
  acceptedAt: Instant
}

/** actor : YOU ou IFRIK côté client ; actorName rempli pour le back-office */
export interface KycHistoryEntry {
  id: number
  fromStatus: string | null
  toStatus: string
  reason: string | null
  actor: string
  actorUserId: Uuid | null
  actorName: string | null
  createdAt: Instant
}

export interface KycClient {
  userId: Uuid
  displayName: string
  /** vide pour un client créé au guichet */
  email: string | null
  phone: string
}

/** contrôle d'identité consigné par l'agent au guichet */
export interface CounterCheck {
  agencyId: Uuid
  agencyLabel: string
  checkedByUserId: Uuid
  checkedByName: string | null
  checkedAt: Instant
  note: string | null
}

export interface KycFile {
  id: Uuid | null
  status: KycState
  statusReason: string | null
  profileType: string | null
  lastName: string | null
  firstNames: string | null
  birthDate: LocalDate | null
  nationality: string | null
  residenceCountry: string | null
  phone: string | null
  email: string | null
  addressLine: string | null
  city: string | null
  idType: string | null
  idNumber: string | null
  idIssueDate: LocalDate | null
  idExpiryDate: LocalDate | null
  documents: KycDocument[]
  consents: KycConsent[]
  requiredConsents: ConsentAcceptance[]
  history: KycHistoryEntry[]
  editable: boolean
  /** validé, mais la pièce a expiré : le dossier redevient modifiable */
  expired: boolean
  submittedAt: Instant | null
  decidedAt: Instant | null
  /** back-office seulement */
  decidedByName: string | null
  /** vide si le client a fait son dossier en ligne */
  counterCheck: CounterCheck | null
  createdAt: Instant | null
  updatedAt: Instant | null
  version: number | null
  /** back-office seulement */
  client: KycClient | null
  availableActions: KycAction[]
}

export interface KycSummary {
  id: Uuid
  userId: Uuid
  status: KycStatus
  lastName: string | null
  firstNames: string | null
  phone: string | null
  email: string | null
  residenceCountry: string | null
  submittedAt: Instant | null
  createdAt: Instant
  updatedAt: Instant
  version: number
}

// ---------- Transferts

export type TransferStatus =
  | 'PENDING_DEPOSIT'
  | 'PROOF_SUBMITTED'
  | 'DEPOSIT_TO_COMPLETE'
  | 'DEPOSIT_CONFIRMED'
  | 'PROCESSING'
  | 'PAID'
  | 'CANCELLED'
  | 'REJECTED'

export type TransferAction =
  | 'SUBMIT_PROOF'
  | 'CONFIRM_DEPOSIT'
  | 'REJECT_DEPOSIT'
  | 'START_PROCESSING'
  | 'MARK_PAID'
  | 'CANCEL'
  | 'REJECT'
  | 'AGENCY_CASH_IN'
  | 'AGENCY_CASH_OUT'
  | 'WALLET_PAY'

export type DepositProofStatus = 'SUBMITTED' | 'ACCEPTED' | 'REFUSED'

export interface Beneficiary {
  fullName: string
  phone: string
  country: string
  payoutMethod: PayoutMethod
  payoutDetails: Record<string, unknown>
}

export interface NewTransfer {
  originCountry: string
  destinationCountry: string
  amountXaf: number
  /** total vu dans le devis ; refusé (QUOTE_CHANGED) s'il ne correspond plus */
  expectedTotalXaf: number
  /** motif : facultatif en ligne, obligatoire au guichet */
  purpose?: string
  beneficiary: Beneficiary
}

export interface DepositProof {
  id: Uuid
  fileId: Uuid
  originalName: string
  contentType: string
  sizeBytes: number
  collectionPointId: Uuid | null
  collectionPointLabel: string | null
  declaredReference: string | null
  depositDate: LocalDate | null
  status: DepositProofStatus
  refusalReason: string | null
  submittedAt: Instant
  reviewedAt: Instant | null
}

export type TimelineType =
  | 'CREATED'
  | 'STATUS_CHANGED'
  | 'PROOF_SUBMITTED'
  | 'PROOF_ACCEPTED'
  | 'PROOF_REFUSED'
  | 'NOTE'
  | 'FORM_PRINTED'

/** actor : YOU ou IFRIK côté client ; CLIENT, STAFF, AGENCY ou SYSTEM côté back-office */
export interface TimelineEntry {
  id: number
  type: TimelineType
  fromStatus: TransferStatus | null
  toStatus: TransferStatus | null
  message: string | null
  actor: string
  actorUserId: Uuid | null
  actorName: string | null
  visibility: 'CLIENT' | 'INTERNAL' | null
  createdAt: Instant
}

export interface Sender {
  userId: Uuid
  displayName: string | null
  email: string | null
  phone: string | null
  kycStatus: KycState
}

/** demande faite en ligne par le client, ou saisie au guichet d'une agence */
export type TransferChannel = 'ONLINE' | 'COUNTER'

export interface TransferView {
  id: Uuid
  reference: string
  originCountry: string
  destinationCountry: string
  amountXaf: number
  feeRateBp: number
  feeXaf: number
  totalXaf: number
  feesIndicative: boolean
  purpose: string | null
  channel: TransferChannel
  /** espèces comptées par l'agence de collecte */
  receivedXaf: number | null
  status: TransferStatus
  statusReason: string | null
  refundRequired: boolean
  refundNotice: string | null
  beneficiary: Beneficiary
  /** code de retrait en espèces : montré à l'expéditeur seul, dépôt confirmé et jusqu'au retrait */
  pickupCode: string | null
  depositProofs: DepositProof[]
  timeline: TimelineEntry[]
  receiptAvailable: boolean
  paidAt: Instant | null
  createdAt: Instant
  updatedAt: Instant
  version: number
  /** back-office seulement */
  sender: Sender | null
  availableActions: TransferAction[]
}

export interface TransferSummary {
  id: Uuid
  reference: string
  originCountry: string
  destinationCountry: string
  amountXaf: number
  feeXaf: number
  totalXaf: number
  status: TransferStatus
  refundRequired: boolean
  beneficiaryFullName: string
  senderUserId: Uuid
  /** back-office seulement */
  senderName: string | null
  createdAt: Instant
  updatedAt: Instant
  version: number
}

export interface TransferDepositInstructions {
  transferId: Uuid
  reference: string
  status: TransferStatus
  amountXaf: number
  feeXaf: number
  totalXaf: number
  feesIndicative: boolean
  deposit: DepositInstructions
}

export interface Receipt {
  transferId: Uuid
  reference: string
  originCountry: string
  destinationCountry: string
  amountXaf: number
  feeRateBp: number
  feeXaf: number
  totalXaf: number
  senderName: string
  beneficiaryFullName: string
  beneficiaryPhone: string
  payoutMethod: PayoutMethod
  createdAt: Instant
  depositConfirmedAt: Instant | null
  paidAt: Instant | null
  fictitious: boolean
  notice: string
}

export interface Comment {
  id: number
  authorUserId: Uuid
  authorName: string
  text: string
  createdAt: Instant
}

export interface CommentRequest {
  text: string
}

// ---------- Notifications

export type NotificationType =
  | 'KYC_VALIDATED'
  | 'KYC_COMPLEMENT_REQUESTED'
  | 'KYC_REJECTED'
  | 'DEPOSIT_PROOF_REFUSED'
  | 'DEPOSIT_CONFIRMED'
  | 'TRANSFER_PROCESSING'
  | 'TRANSFER_PAID'
  | 'TRANSFER_CANCELLED'
  | 'TRANSFER_REJECTED'
  | 'UV_REQUEST_APPROVED'
  | 'UV_REQUEST_REJECTED'
  | 'UV_RECEIVED'
  | 'UV_BALANCE_LOW'
  | 'WALLET_DEPOSIT_RECEIVED'
  | 'WALLET_MONEY_RECEIVED'
  | 'WALLET_PAYMENT_RECEIVED'
  | 'WALLET_WITHDRAWAL_TO_CONFIRM'
  | 'WALLET_WITHDRAWAL_CONFIRMED'
  | 'WALLET_WITHDRAWAL_REFUSED'
  | 'WALLET_PIN_BLOCKED'
  | 'WALLET_PIN_RESET'

export interface Notification {
  id: Uuid
  type: NotificationType
  params: Record<string, unknown>
  read: boolean
  readAt: Instant | null
  createdAt: Instant
}

// ---------- Back-office

export interface QueueOf<T> {
  count: number
  oldest: T[]
}

export interface KycQueueEntry {
  kycFileId: Uuid
  userId: Uuid
  clientName: string | null
  submittedAt: Instant
}

export interface DepositQueueEntry {
  transferId: Uuid
  reference: string
  senderUserId: Uuid
  senderName: string | null
  totalXaf: number
  depositProofId: Uuid
  proofSubmittedAt: Instant
}

export interface Dashboard {
  transfersByStatus: Partial<Record<TransferStatus, number>>
  kycByStatus: Partial<Record<KycStatus, number>>
  kycToReview: QueueOf<KycQueueEntry>
  depositsToVerify: QueueOf<DepositQueueEntry>
}

export interface ClientRow {
  id: Uuid
  displayName: string
  /** vide pour un client créé au guichet */
  email: string | null
  phone: string
  enabled: boolean
  kycStatus: KycState
  createdAt: Instant
}

export interface DemoResetResult {
  status: string
  message: string
}

// ---------- Grand livre (1 UV = 1 XAF) et barème

export type UvOperationType =
  | 'ISSUE'
  | 'SUPPLY'
  | 'RETURN'
  | 'CASH_IN'
  | 'CASH_OUT'
  | 'DEPOSIT'
  | 'WITHDRAWAL'
  | 'P2P'
  | 'MERCHANT_PAYMENT'
  | 'TRANSFER_PAYMENT'
  | 'FEE'
  | 'TAX'
  | 'COMMISSION'
  | 'COMMISSION_PAYOUT'

/** ligne de relevé : montant positif = entrée, négatif = sortie */
export interface UvOperation {
  id: number
  operationId: Uuid
  type: UvOperationType
  amountXaf: number
  balanceAfterXaf: number
  counterparty: string | null
  reference: string | null
  createdAt: Instant
}

/** taux en points de base (150 = 1,5 %) */
export interface Tariff {
  id: Uuid
  country: string
  type: UvOperationType
  minAmountXaf: number
  maxAmountXaf: number
  feeRateBp: number
  feeMinXaf: number
  feeMaxXaf: number
  taxRateBp: number
  taxFlatXaf: number
  agentCommissionBp: number
  superPartnerCommissionBp: number
  version: number
}

export type TariffUpdate = Omit<Tariff, 'id' | 'country' | 'type'>

// ---------- Réseau : super partenaires et agents

export type AgencyType = 'SUPER_PARTNER' | 'AGENT'
export type AgencyStatus = 'ACTIVE' | 'SUSPENDED'
export type UvRequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED'
/** habilitations données par l'admin : dossiers KYC (super partenaire), encaissement (agent) */
export type AgencyPermission = 'KYC_APPROVAL' | 'CASH_COLLECTION'

export interface Agency {
  id: Uuid
  code: string
  name: string
  type: AgencyType
  superPartnerId: Uuid | null
  managerUserId: Uuid
  managerName: string
  country: string
  city: string
  address: string | null
  status: AgencyStatus
  permissions: AgencyPermission[]
  uvBalanceXaf: number
  commissionBalanceXaf: number
  /** 0 : pas d'alerte */
  lowBalanceThresholdXaf: number
  createdAt: Instant
  version: number
}

export interface NewManager {
  email: string
  phone: string
  displayName: string
  password: string
}

export interface NewAgency {
  name: string
  city: string
  address?: string
  manager: NewManager
}

export interface NewSuperPartner {
  country: string
  agency: NewAgency
}

export interface UvRequest {
  id: Uuid
  agencyId: Uuid
  agencyCode: string
  agencyName: string
  amountXaf: number
  paymentReference: string | null
  status: UvRequestStatus
  reason: string | null
  decidedAt: Instant | null
  createdAt: Instant
  version: number
}

export interface UvPosition {
  inCirculationXaf: number
  agenciesXaf: number
  commissionsXaf: number
  walletsXaf: number
  ifrikFeesXaf: number
  taxesXaf: number
}

export interface UvRequestBody {
  amountXaf: number
  paymentReference?: string
}

export interface AmountBody {
  amountXaf: number
}

export interface AgencySettings {
  lowBalanceThresholdXaf: number
  version: number
}

export interface AgencyStatusBody {
  status: AgencyStatus
  version: number
}

export interface AgencyPermissionsBody {
  permissions: AgencyPermission[]
  version: number
}

export interface UvSupply {
  agentId: Uuid
  amountXaf: number
  paymentReference?: string
}

export interface UvIssue {
  amountXaf: number
  paymentReference: string
}

/** transfert vu au guichet : CASH_IN = encaisser cashXaf (frais compris), CASH_OUT = remettre cashXaf */
export interface AgencyTransfer {
  id: Uuid
  reference: string
  status: TransferStatus
  operation: 'CASH_IN' | 'CASH_OUT' | null
  cashXaf: number
  /** retrait seulement, pour contrôler la pièce d'identité */
  beneficiaryFullName: string | null
  version: number
}

export interface CashInBody {
  version: number
  /** montant compté : exactement le total, frais compris */
  receivedXaf: number
}

export interface CashOutBody {
  version: number
  pickupCode: string
}

// ---------- Guichet : fiche client, KYC manuel et demande de transfert

export interface ClientMatch {
  id: Uuid
  displayName: string
  phone: string
  kycStatus: KycState
}

/** identité et pièce saisies par l'agent ; version : celle de la fiche lue */
export interface ClientIdentityBody {
  lastName: string
  firstNames: string
  birthDate: LocalDate
  nationality: string
  residenceCountry: string
  email?: string
  addressLine?: string
  city?: string
  idNumber: string
  idIssueDate?: LocalDate
  idExpiryDate: LocalDate
  acceptedConsents?: ConsentAcceptance[]
  version?: number
}

export interface NewClientBody {
  phone: string
  identity: ClientIdentityBody
}

export interface KycCheckBody {
  version: number
  identityConfirmed: true
  note?: string
}

/** KYC vu du guichet : les pièces sont listées, sans lien vers leur contenu */
export interface CounterKyc {
  status: KycState
  statusReason: string | null
  expired: boolean
  editable: boolean
  /** KYC validé et pièce encore valable */
  canSendTransfer: boolean
  documents: { side: KycSide; uploadedAt: Instant }[]
  consents: KycConsent[]
  requiredConsents: ConsentAcceptance[]
  check: CounterCheck | null
  submittedAt: Instant | null
  decidedAt: Instant | null
  decidedBy: string | null
}

export interface ClientCard {
  id: Uuid
  displayName: string
  phone: string
  onlineAccount: boolean
  lastName: string | null
  firstNames: string | null
  birthDate: LocalDate | null
  nationality: string | null
  residenceCountry: string | null
  email: string | null
  addressLine: string | null
  city: string | null
  idType: string | null
  idNumber: string | null
  idIssueDate: LocalDate | null
  idExpiryDate: LocalDate | null
  kyc: CounterKyc
  /** version du dossier KYC, vide s'il n'existe pas encore */
  version: number | null
}

export interface CounterQuoteRequest extends QuoteRequest {
  clientId: Uuid
}

export interface NewCounterRequest extends NewTransfer {
  clientId: Uuid
  purpose: string
}

/** demande de transfert vue du guichet */
export interface CounterRequest {
  id: Uuid
  reference: string
  clientId: Uuid
  clientName: string
  clientPhone: string
  originCountry: string
  destinationCountry: string
  amountXaf: number
  feeXaf: number
  totalXaf: number
  feesIndicative: boolean
  purpose: string | null
  beneficiary: Beneficiary
  status: TransferStatus
  statusLabel: string
  statusReason: string | null
  /** vide tant que l'encaissement n'est pas confirmé */
  receivedXaf: number | null
  /** remis par l'agence qui a encaissé, à un client sans compte en ligne */
  pickupCode: string | null
  /** impressions déjà faites : 0 = la prochaine est l'original */
  printCount: number
  createdAt: Instant
  paidAt: Instant | null
  version: number
}

// ---------- Portefeuille

export type WalletStatus = 'ACTIVE' | 'SUSPENDED'
export type PinStatus = 'SET' | 'BLOCKED' | 'TO_CHOOSE'
export type WithdrawalStatus = 'PENDING' | 'CONFIRMED' | 'REFUSED' | 'EXPIRED'

export interface Wallet {
  userId: Uuid
  holderName: string
  phone: string
  country: string
  status: WalletStatus
  pinStatus: PinStatus
  balanceXaf: number
  createdAt: Instant
  version: number
}

export interface Withdrawal {
  id: Uuid
  clientName: string
  clientPhone: string
  agentCode: string
  agentName: string
  amountXaf: number
  feeXaf: number
  taxXaf: number
  totalXaf: number
  status: WithdrawalStatus
  expiresAt: Instant
  decidedAt: Instant | null
  createdAt: Instant
  version: number
}

/** devis d'un envoi ou d'un paiement : nom du destinataire avant de confirmer */
export interface PaymentQuote {
  recipientName: string
  amountXaf: number
  feeXaf: number
  taxXaf: number
  totalXaf: number
}

export interface Merchant {
  id: Uuid
  code: string
  name: string
  country: string
  ownerUserId: Uuid
  active: boolean
  version: number
}

export interface PinBody {
  pin: string
}

export interface ChangePinBody {
  /** vide quand le code a été réinitialisé par IFRIK */
  currentPin?: string
  newPin: string
}

export interface WalletTransferQuote {
  phone: string
  amountXaf: number
}

export interface WalletTransferBody extends WalletTransferQuote {
  pin: string
}

export interface MerchantPaymentQuote {
  merchantCode: string
  amountXaf: number
}

export interface MerchantPaymentBody extends MerchantPaymentQuote {
  reference?: string
  pin: string
}

export interface PinConfirmBody {
  version: number
  pin: string
}

export interface PhoneBody {
  phone: string
}

export interface CashBody {
  phone: string
  amountXaf: number
}

export interface HolderView {
  holderName: string
}

export interface DepositReceipt {
  holderName: string
  amountXaf: number
}

export interface WalletStatusBody {
  status: WalletStatus
  version: number
}

export interface NewMerchant {
  name: string
  ownerPhone: string
}

export interface MerchantActiveBody {
  active: boolean
  version: number
}

// ---------- Paramètres de liste

export interface PageQuery {
  page?: number
  size?: number
  /** ex. "createdAt,desc" */
  sort?: string[]
}

export interface TransferListQuery extends PageQuery {
  status?: TransferStatus[]
  originCountry?: string
  destinationCountry?: string
  from?: LocalDate
  to?: LocalDate
  q?: string
}

export interface KycListQuery extends PageQuery {
  status?: KycStatus[]
  from?: LocalDate
  to?: LocalDate
  q?: string
}

export interface SearchQuery extends PageQuery {
  q?: string
}

/** q : référence, nom ou téléphone du client */
export interface CounterRequestQuery extends PageQuery {
  q?: string
  clientId?: Uuid
  status?: TransferStatus[]
}

export interface AgencyKycQuery extends PageQuery {
  status?: KycStatus[]
}

export interface AgencyListQuery extends PageQuery {
  type?: AgencyType
  status?: AgencyStatus
  superPartnerId?: Uuid
  country?: string
}

export interface UvRequestListQuery extends PageQuery {
  status?: UvRequestStatus
}

export interface UserListQuery extends PageQuery {
  role?: Role
  q?: string
}

export interface NotificationListQuery extends PageQuery {
  unreadOnly?: boolean
}
