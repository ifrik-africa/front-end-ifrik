// Modèles de l'API IFRIK (repris des records Java du backend, module par module)

export type Uuid = string
/** Date et heure ISO 8601 (UTC) */
export type Instant = string
/** Date seule AAAA-MM-JJ */
export type LocalDate = string

// ---------- Commun

export type Role = 'CLIENT' | 'OPERATOR' | 'ADMIN'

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
  | 'INVALID_CREDENTIALS'
  | 'UNAUTHENTICATED'
  | 'INVALID_REFRESH_TOKEN'
  | 'ACCESS_DENIED'
  | 'KYC_NOT_VALIDATED'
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
  | 'TOO_MANY_ATTEMPTS'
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
  retryAfterSeconds?: number
}

export interface VersionRequest {
  version: number
}

export interface DecisionRequest {
  version: number
  reason?: string
}

// ---------- Identité

export interface LoginRequest {
  login: string
  password: string
}

export interface RegisterRequest {
  firstNames: string
  lastName: string
  phone: string
  email: string
  password: string
}

export interface RefreshRequest {
  refreshToken: string
}

export interface AuthUser {
  id: Uuid
  displayName: string
  role: Role
}

export interface AuthResponse {
  accessToken: string
  tokenType: string
  /** secondes */
  expiresIn: number
  refreshToken: string
  /** secondes */
  refreshExpiresIn: number
  user: AuthUser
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
  email: string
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
  email: string
  phone: string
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
  submittedAt: Instant | null
  decidedAt: Instant | null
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

/** actor : YOU ou IFRIK côté client ; CLIENT, STAFF ou SYSTEM côté back-office */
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
  status: TransferStatus
  statusReason: string | null
  refundRequired: boolean
  refundNotice: string | null
  beneficiary: Beneficiary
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
  email: string
  phone: string
  enabled: boolean
  kycStatus: KycState
  createdAt: Instant
}

export interface DemoResetResult {
  status: string
  message: string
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

export interface UserListQuery extends PageQuery {
  role?: Role
  q?: string
}

export interface NotificationListQuery extends PageQuery {
  unreadOnly?: boolean
}
