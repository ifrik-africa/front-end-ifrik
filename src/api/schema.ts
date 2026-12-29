// Routes de l'API au format attendu par openapi-fetch
// (même forme que le fichier généré par openapi-typescript : npm run api:types pour comparer)
import type * as T from './types'

type Headers = { [name: string]: unknown }
type Json<B> = { content: { 'application/json': B } }
type Multipart = { content: { 'multipart/form-data': FormData } }
type Ok<R> = { headers: Headers; content: { 'application/json': R } }
type Errors = { default: { headers: Headers; content: { 'application/problem+json': T.ApiProblem } } }

type NoParams = { query?: never; header?: never; path?: never; cookie?: never }
type Query<Q> = { query?: Q; header?: never; path?: never; cookie?: never }
type Path<P> = { query?: never; header?: never; path: P; cookie?: never }
type Id = Path<{ id: string }>
type Idempotent = { query?: never; header?: { 'Idempotency-Key'?: string }; path?: never; cookie?: never }
type IdIdempotent = { query?: never; header?: { 'Idempotency-Key'?: string }; path: { id: string }; cookie?: never }
type PathQuery<P, Q> = { query?: Q; header?: never; path: P; cookie?: never }
type Ref = Path<{ reference: string }>
type UserId = Path<{ userId: string }>

type Get<P, R> = { parameters: P; requestBody?: never; responses: { 200: Ok<R> } & Errors }
type Post<P, B, R> = { parameters: P; requestBody: B; responses: { 200: Ok<R> } & Errors }
type Create<P, B, R> = { parameters: P; requestBody: B; responses: { 200: Ok<R>; 201: Ok<R> } & Errors }
type Put<P, B, R> = Post<P, B, R>
type Patch<P, B, R> = Post<P, B, R>
/** POST sans corps */
type Action<P, R> = { parameters: P; requestBody?: never; responses: { 200: Ok<R> } & Errors }
type Delete<P, R> = Get<P, R>
type FileGet = {
  parameters: Id
  requestBody?: never
  responses: { 200: { headers: Headers; content: { 'application/octet-stream': Blob } } } & Errors
}
/** document créé à la demande par le backend */
type PdfAction<P> = {
  parameters: P
  requestBody?: never
  responses: { 200: { headers: Headers; content: { 'application/pdf': Blob } } } & Errors
}

export interface paths {
  // Inscription (connexion, renouvellement et déconnexion : Keycloak)
  '/api/v1/auth/register': { post: Create<NoParams, Json<T.RegisterRequest>, T.RegisteredUser> }

  // Profil et référentiels
  '/api/v1/me': { get: Get<NoParams, T.Me> }
  '/api/v1/countries': { get: Get<NoParams, T.Country[]> }
  '/api/v1/corridors': { get: Get<NoParams, T.Corridor[]> }
  '/api/v1/corridors/{id}/payout-methods': { get: Get<Id, T.PayoutMethodOption[]> }

  // KYC du client
  '/api/v1/kyc/me': {
    get: Get<NoParams, T.KycFile>
    put: Put<NoParams, Json<T.KycDraftRequest>, T.KycFile>
  }
  '/api/v1/kyc/me/documents': {
    post: Create<{ query: { side: T.KycSide }; header?: never; path?: never; cookie?: never }, Multipart, T.KycFile>
  }
  '/api/v1/kyc/me/documents/{documentId}': { delete: Delete<Path<{ documentId: string }>, T.KycFile> }
  '/api/v1/kyc/me/submit': { post: Post<NoParams, Json<T.VersionRequest>, T.KycFile> }

  // Transferts du client
  '/api/v1/transfers/quote': { post: Post<NoParams, Json<T.QuoteRequest>, T.Quote> }
  '/api/v1/transfers': {
    get: Get<Query<T.TransferListQuery>, T.PageResponse<T.TransferSummary>>
    post: Create<Idempotent, Json<T.NewTransfer>, T.TransferView>
  }
  '/api/v1/transfers/{id}': { get: Get<Id, T.TransferView> }
  '/api/v1/transfers/{id}/deposit-instructions': { get: Get<Id, T.TransferDepositInstructions> }
  '/api/v1/transfers/{id}/deposit-proofs': {
    get: Get<Id, T.DepositProof[]>
    post: Create<IdIdempotent, Multipart, T.TransferView>
  }
  '/api/v1/transfers/{id}/receipt': { get: Get<Id, T.Receipt> }
  '/api/v1/transfers/{id}/cancel': { post: Post<Id, Json<T.DecisionRequest>, T.TransferView> }

  // Portefeuille du client
  '/api/v1/wallet': {
    get: Get<NoParams, T.Wallet>
    post: Create<NoParams, Json<T.PinBody>, T.Wallet>
  }
  '/api/v1/wallet/pin': { put: Put<NoParams, Json<T.ChangePinBody>, T.Wallet> }
  '/api/v1/wallet/operations': { get: Get<Query<T.PageQuery>, T.PageResponse<T.UvOperation>> }
  '/api/v1/wallet/transfers/quote': { post: Post<NoParams, Json<T.WalletTransferQuote>, T.PaymentQuote> }
  '/api/v1/wallet/transfers': { post: Post<Idempotent, Json<T.WalletTransferBody>, T.Wallet> }
  '/api/v1/wallet/payments/quote': { post: Post<NoParams, Json<T.MerchantPaymentQuote>, T.PaymentQuote> }
  '/api/v1/wallet/payments': { post: Post<Idempotent, Json<T.MerchantPaymentBody>, T.Wallet> }
  '/api/v1/wallet/ifrik-transfers/{transferId}/pay': {
    post: Post<Path<{ transferId: string }>, Json<T.PinConfirmBody>, T.Wallet>
  }
  '/api/v1/wallet/withdrawals': { get: Get<Query<T.PageQuery>, T.PageResponse<T.Withdrawal>> }
  '/api/v1/wallet/withdrawals/{id}/confirm': { post: Post<Id, Json<T.PinConfirmBody>, T.Withdrawal> }
  '/api/v1/wallet/withdrawals/{id}/refuse': { post: Post<Id, Json<T.VersionRequest>, T.Withdrawal> }

  // Guichet de l'agent : fiche client et contrôle d'identité
  '/api/v1/agent/clients': {
    get: Get<{ query: { q: string }; header?: never; path?: never; cookie?: never }, T.ClientMatch[]>
    post: Create<NoParams, Json<T.NewClientBody>, T.ClientCard>
  }
  '/api/v1/agent/clients/{id}': {
    get: Get<Id, T.ClientCard>
    put: Put<Id, Json<T.ClientIdentityBody>, T.ClientCard>
  }
  '/api/v1/agent/clients/{id}/documents': {
    post: Create<{ query: { side: T.KycSide }; header?: never; path: { id: string }; cookie?: never }, Multipart, T.ClientCard>
  }
  '/api/v1/agent/clients/{id}/kyc-check': { post: Post<Id, Json<T.KycCheckBody>, T.ClientCard> }

  // Guichet de l'agent : demandes de transfert
  '/api/v1/agent/transfer-requests/quote': { post: Post<NoParams, Json<T.CounterQuoteRequest>, T.Quote> }
  '/api/v1/agent/transfer-requests': {
    get: Get<Query<T.CounterRequestQuery>, T.PageResponse<T.CounterRequest>>
    post: Create<Idempotent, Json<T.NewCounterRequest>, T.CounterRequest>
  }
  '/api/v1/agent/transfer-requests/{reference}': { get: Get<Ref, T.CounterRequest> }
  '/api/v1/agent/transfer-requests/{reference}/form': { post: PdfAction<Ref> }

  // Guichet de l'agent : portefeuilles des clients, transferts en espèces
  '/api/v1/agent/wallets/lookup': { post: Post<NoParams, Json<T.PhoneBody>, T.HolderView> }
  '/api/v1/agent/wallets/deposits': { post: Post<Idempotent, Json<T.CashBody>, T.DepositReceipt> }
  '/api/v1/agent/wallets/withdrawals': {
    get: Get<Query<T.PageQuery>, T.PageResponse<T.Withdrawal>>
    post: Create<NoParams, Json<T.CashBody>, T.Withdrawal>
  }
  '/api/v1/agent/transfers/{reference}': { get: Get<Ref, T.AgencyTransfer> }
  '/api/v1/agent/transfers/{reference}/cash-in': { post: Post<Ref, Json<T.CashInBody>, T.AgencyTransfer> }
  '/api/v1/agent/transfers/{reference}/cash-out': { post: Post<Ref, Json<T.CashOutBody>, T.AgencyTransfer> }

  // Mon agence (super partenaire, agent) : UV, demandes, commissions
  '/api/v1/agency/me': {
    get: Get<NoParams, T.Agency>
    patch: Patch<NoParams, Json<T.AgencySettings>, T.Agency>
  }
  '/api/v1/agency/uv-operations': { get: Get<Query<T.PageQuery>, T.PageResponse<T.UvOperation>> }
  '/api/v1/agency/uv-requests': {
    get: Get<Query<T.PageQuery>, T.PageResponse<T.UvRequest>>
    post: Create<NoParams, Json<T.UvRequestBody>, T.UvRequest>
  }
  '/api/v1/agency/uv-returns': { post: Post<Idempotent, Json<T.AmountBody>, T.Agency> }
  '/api/v1/agency/commissions': { get: Get<Query<T.PageQuery>, T.PageResponse<T.UvOperation>> }
  '/api/v1/agency/commission-payouts': { post: Post<Idempotent, Json<T.AmountBody>, T.Agency> }

  // Super partenaire habilité : dossiers KYC contrôlés par ses agents
  '/api/v1/agency/kyc-files': { get: Get<Query<T.AgencyKycQuery>, T.PageResponse<T.KycSummary>> }
  '/api/v1/agency/kyc-files/{id}': { get: Get<Id, T.KycFile> }
  '/api/v1/agency/kyc-files/{id}/validate': { post: Post<Id, Json<T.DecisionRequest>, T.KycFile> }
  '/api/v1/agency/kyc-files/{id}/request-complement': { post: Post<Id, Json<T.DecisionRequest>, T.KycFile> }
  '/api/v1/agency/kyc-files/{id}/reject': { post: Post<Id, Json<T.DecisionRequest>, T.KycFile> }

  // Super partenaire : ses agents et leurs demandes d'UV
  '/api/v1/super-partner/agents': {
    get: Get<NoParams, T.Agency[]>
    post: Create<NoParams, Json<T.NewAgency>, T.Agency>
  }
  '/api/v1/super-partner/agents/{id}': {
    get: Get<Id, T.Agency>
    patch: Patch<Id, Json<T.AgencyStatusBody>, T.Agency>
  }
  '/api/v1/super-partner/agents/{id}/uv-operations': {
    get: Get<PathQuery<{ id: string }, T.PageQuery>, T.PageResponse<T.UvOperation>>
  }
  '/api/v1/super-partner/uv-supplies': { post: Post<Idempotent, Json<T.UvSupply>, T.Agency> }
  '/api/v1/super-partner/uv-requests': { get: Get<Query<T.UvRequestListQuery>, T.PageResponse<T.UvRequest>> }
  '/api/v1/super-partner/uv-requests/{id}/approve': { post: Post<Id, Json<T.VersionRequest>, T.UvRequest> }
  '/api/v1/super-partner/uv-requests/{id}/reject': { post: Post<Id, Json<T.DecisionRequest>, T.UvRequest> }

  // Fichiers (pièces KYC, justificatifs)
  '/api/v1/files/{id}': { get: FileGet }

  // Notifications
  '/api/v1/notifications': { get: Get<Query<T.NotificationListQuery>, T.PageResponse<T.Notification>> }
  '/api/v1/notifications/unread-count': { get: Get<NoParams, { count: number }> }
  '/api/v1/notifications/{id}/read': { post: { parameters: Id; requestBody?: never; responses: { 200: Ok<T.Notification> } & Errors } }
  '/api/v1/notifications/read-all': { post: { parameters: NoParams; requestBody?: never; responses: { 200: Ok<{ updated: number }> } & Errors } }

  // Back-office
  '/api/v1/backoffice/dashboard': { get: Get<NoParams, T.Dashboard> }
  '/api/v1/backoffice/clients': { get: Get<Query<T.SearchQuery>, T.PageResponse<T.ClientRow>> }
  '/api/v1/backoffice/kyc-files': { get: Get<Query<T.KycListQuery>, T.PageResponse<T.KycSummary>> }
  '/api/v1/backoffice/kyc-files/{id}': { get: Get<Id, T.KycFile> }
  '/api/v1/backoffice/kyc-files/{id}/validate': { post: Post<Id, Json<T.DecisionRequest>, T.KycFile> }
  '/api/v1/backoffice/kyc-files/{id}/request-complement': { post: Post<Id, Json<T.DecisionRequest>, T.KycFile> }
  '/api/v1/backoffice/kyc-files/{id}/reject': { post: Post<Id, Json<T.DecisionRequest>, T.KycFile> }
  '/api/v1/backoffice/transfers': { get: Get<Query<T.TransferListQuery>, T.PageResponse<T.TransferSummary>> }
  '/api/v1/backoffice/transfers/{id}': { get: Get<Id, T.TransferView> }
  '/api/v1/backoffice/transfers/{id}/deposit-proofs': { get: Get<Id, T.DepositProof[]> }
  '/api/v1/backoffice/transfers/{id}/receipt': { get: Get<Id, T.Receipt> }
  '/api/v1/backoffice/transfers/{id}/confirm-deposit': { post: Post<Id, Json<T.VersionRequest>, T.TransferView> }
  '/api/v1/backoffice/transfers/{id}/reject-deposit': { post: Post<Id, Json<T.DecisionRequest>, T.TransferView> }
  '/api/v1/backoffice/transfers/{id}/start-processing': { post: Post<Id, Json<T.VersionRequest>, T.TransferView> }
  '/api/v1/backoffice/transfers/{id}/mark-paid': { post: Post<Id, Json<T.VersionRequest>, T.TransferView> }
  '/api/v1/backoffice/transfers/{id}/cancel': { post: Post<Id, Json<T.DecisionRequest>, T.TransferView> }
  '/api/v1/backoffice/transfers/{id}/reject': { post: Post<Id, Json<T.DecisionRequest>, T.TransferView> }
  '/api/v1/backoffice/transfers/{id}/comments': {
    get: Get<Id, T.Comment[]>
    post: Create<Id, Json<T.CommentRequest>, T.Comment>
  }

  // Back-office : réseau et UV
  '/api/v1/backoffice/agencies': { get: Get<Query<T.AgencyListQuery>, T.PageResponse<T.Agency>> }
  '/api/v1/backoffice/agencies/{id}': { get: Get<Id, T.Agency> }
  '/api/v1/backoffice/agencies/{id}/uv-operations': {
    get: Get<PathQuery<{ id: string }, T.PageQuery>, T.PageResponse<T.UvOperation>>
  }
  '/api/v1/backoffice/uv-position': { get: Get<NoParams, T.UvPosition> }
  '/api/v1/backoffice/super-partners/{id}/uv-issues': { post: Post<IdIdempotent, Json<T.UvIssue>, T.Agency> }
  '/api/v1/backoffice/uv-requests': { get: Get<Query<T.UvRequestListQuery>, T.PageResponse<T.UvRequest>> }
  '/api/v1/backoffice/uv-requests/{id}/approve': { post: Post<Id, Json<T.VersionRequest>, T.UvRequest> }
  '/api/v1/backoffice/uv-requests/{id}/reject': { post: Post<Id, Json<T.DecisionRequest>, T.UvRequest> }

  // Back-office : portefeuilles, marchands, barème
  '/api/v1/backoffice/wallets/{userId}': {
    get: Get<UserId, T.Wallet>
    patch: Patch<UserId, Json<T.WalletStatusBody>, T.Wallet>
  }
  '/api/v1/backoffice/wallets/{userId}/operations': {
    get: Get<PathQuery<{ userId: string }, T.PageQuery>, T.PageResponse<T.UvOperation>>
  }
  '/api/v1/backoffice/wallets/{userId}/reset-pin': { post: Action<UserId, T.Wallet> }
  '/api/v1/backoffice/merchants': { get: Get<Query<T.PageQuery>, T.PageResponse<T.Merchant>> }
  '/api/v1/backoffice/uv-tariffs': { get: Get<NoParams, T.Tariff[]> }

  // Administration
  '/api/v1/admin/users': {
    get: Get<Query<T.UserListQuery>, T.PageResponse<T.UserSummary>>
    post: Create<NoParams, Json<T.CreateOperatorRequest>, T.UserSummary>
  }
  '/api/v1/admin/users/{id}': {
    patch: { parameters: Id; requestBody: Json<T.UpdateUserRequest>; responses: { 200: Ok<T.UserSummary> } & Errors }
  }
  '/api/v1/admin/corridors/{id}': { put: Put<Id, Json<T.CorridorUpdateRequest>, T.Corridor> }
  '/api/v1/admin/collection-points': {
    get: Get<Query<{ country?: string }>, T.CollectionPoint[]>
    post: Create<NoParams, Json<T.CollectionPointRequest>, T.CollectionPoint>
  }
  '/api/v1/admin/collection-points/{id}': { put: Put<Id, Json<T.CollectionPointRequest>, T.CollectionPoint> }
  '/api/v1/admin/payout-options': { get: Get<NoParams, T.PayoutMethodOption[]> }
  '/api/v1/admin/payout-options/{id}': { put: Put<Id, Json<T.PayoutOptionUpdateRequest>, T.PayoutMethodOption> }
  '/api/v1/admin/super-partners': { post: Create<NoParams, Json<T.NewSuperPartner>, T.Agency> }
  '/api/v1/admin/super-partners/{id}': { patch: Patch<Id, Json<T.AgencyStatusBody>, T.Agency> }
  '/api/v1/admin/agencies/{id}/permissions': { put: Put<Id, Json<T.AgencyPermissionsBody>, T.Agency> }
  '/api/v1/admin/merchants': { post: Create<NoParams, Json<T.NewMerchant>, T.Merchant> }
  '/api/v1/admin/merchants/{id}': { patch: Patch<Id, Json<T.MerchantActiveBody>, T.Merchant> }
  '/api/v1/admin/uv-tariffs/{id}': { put: Put<Id, Json<T.TariffUpdate>, T.Tariff> }
  '/api/v1/admin/demo/reset': {
    post: { parameters: NoParams; requestBody?: never; responses: { 200: Ok<T.DemoResetResult> } & Errors }
  }
}
