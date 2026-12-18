// Routes de l'API au format attendu par openapi-fetch
// (même forme que le fichier généré par openapi-typescript : npm run api:types pour comparer)
import type * as T from './types'

type Headers = { [name: string]: unknown }
type Json<B> = { content: { 'application/json': B } }
type Multipart = { content: { 'multipart/form-data': FormData } }
type Ok<R> = { headers: Headers; content: { 'application/json': R } }
type NoContent = { headers: Headers; content?: never }
type Errors = { default: { headers: Headers; content: { 'application/problem+json': T.ApiProblem } } }

type NoParams = { query?: never; header?: never; path?: never; cookie?: never }
type Query<Q> = { query?: Q; header?: never; path?: never; cookie?: never }
type Path<P> = { query?: never; header?: never; path: P; cookie?: never }
type Id = Path<{ id: string }>
type Idempotent = { query?: never; header?: { 'Idempotency-Key'?: string }; path?: never; cookie?: never }
type IdIdempotent = { query?: never; header?: { 'Idempotency-Key'?: string }; path: { id: string }; cookie?: never }

type Get<P, R> = { parameters: P; requestBody?: never; responses: { 200: Ok<R> } & Errors }
type Post<P, B, R> = { parameters: P; requestBody: B; responses: { 200: Ok<R> } & Errors }
type Create<P, B, R> = { parameters: P; requestBody: B; responses: { 200: Ok<R>; 201: Ok<R> } & Errors }
type Put<P, B, R> = Post<P, B, R>
type Delete<P, R> = Get<P, R>
type FileGet = {
  parameters: Id
  requestBody?: never
  responses: { 200: { headers: Headers; content: { 'application/octet-stream': Blob } } } & Errors
}

export interface paths {
  // Authentification
  '/api/v1/auth/register': { post: Create<NoParams, Json<T.RegisterRequest>, T.AuthResponse> }
  '/api/v1/auth/login': { post: Post<NoParams, Json<T.LoginRequest>, T.AuthResponse> }
  '/api/v1/auth/refresh': { post: Post<NoParams, Json<T.RefreshRequest>, T.AuthResponse> }
  '/api/v1/auth/logout': {
    post: { parameters: NoParams; requestBody: Json<T.RefreshRequest>; responses: { 204: NoContent } & Errors }
  }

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
  '/api/v1/admin/demo/reset': {
    post: { parameters: NoParams; requestBody?: never; responses: { 200: Ok<T.DemoResetResult> } & Errors }
  }
}
