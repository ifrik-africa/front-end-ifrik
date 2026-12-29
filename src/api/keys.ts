// Clés du cache de requêtes, une famille par module de l'API
import type {
  AgencyListQuery,
  CounterRequestQuery,
  KycListQuery,
  NotificationListQuery,
  SearchQuery,
  TransferListQuery,
  UserListQuery,
  UvRequestListQuery,
} from './types'

/** qui décide des dossiers KYC : le back-office IFRIK, ou un super partenaire habilité */
export type KycScope = 'staff' | 'partner'

export const keys = {
  me: ['me'] as const,
  countries: ['countries'] as const,
  corridors: ['corridors'] as const,
  payoutMethods: (corridorId: string) => ['payout-methods', corridorId] as const,
  quote: (origin: string, destination: string, amount: number) => ['quote', origin, destination, amount] as const,

  myKyc: ['kyc', 'me'] as const,

  myTransfers: ['transfers', 'mine'] as const,
  myTransferList: (q: TransferListQuery) => ['transfers', 'mine', 'list', q] as const,
  myTransfer: (id: string) => ['transfers', 'mine', id] as const,
  depositInstructions: (id: string) => ['transfers', 'mine', id, 'deposit'] as const,
  receipt: (scope: 'client' | 'staff', id: string) => ['receipt', scope, id] as const,

  notifications: ['notifications'] as const,
  notificationList: (q: NotificationListQuery) => ['notifications', 'list', q] as const,
  unreadCount: ['notifications', 'unread'] as const,

  file: (id: string) => ['file', id] as const,

  wallet: ['wallet'] as const,
  walletOperations: (page: number) => ['wallet', 'operations', page] as const,
  myWithdrawals: ['wallet', 'withdrawals'] as const,

  agency: ['agency'] as const,
  myAgency: ['agency', 'me'] as const,
  myUvOperations: (page: number, size: number) => ['agency', 'operations', page, size] as const,
  myUvRequests: (page: number) => ['agency', 'requests', page] as const,
  myCommissions: (page: number) => ['agency', 'commissions', page] as const,

  partner: ['partner'] as const,
  agents: ['partner', 'agents'] as const,
  agent: (id: string) => ['partner', 'agents', id] as const,
  agentOperations: (id: string, page: number) => ['partner', 'agents', id, 'operations', page] as const,
  agentRequests: (q: UvRequestListQuery) => ['partner', 'requests', q] as const,

  desk: ['desk'] as const,
  deskClientSearch: (q: string) => ['desk', 'client-search', q] as const,
  deskClient: (id: string) => ['desk', 'client', id] as const,
  deskQuote: (clientId: string, origin: string, destination: string, amount: number) =>
    ['desk', 'quote', clientId, origin, destination, amount] as const,
  deskRequests: ['desk', 'requests'] as const,
  deskRequestList: (q: CounterRequestQuery) => ['desk', 'requests', 'list', q] as const,
  deskRequest: (reference: string) => ['desk', 'requests', 'one', reference] as const,
  deskTransfer: (reference: string) => ['desk', 'transfer', reference] as const,
  deskWithdrawals: (page: number) => ['desk', 'withdrawals', page] as const,

  dashboard: ['bo', 'dashboard'] as const,
  boTransfers: ['bo', 'transfers'] as const,
  boTransferList: (q: TransferListQuery) => ['bo', 'transfers', 'list', q] as const,
  boTransfer: (id: string) => ['bo', 'transfers', id] as const,
  kycFiles: (scope: KycScope) => ['kyc-files', scope] as const,
  kycList: (scope: KycScope, q: KycListQuery) => ['kyc-files', scope, 'list', q] as const,
  kycFile: (scope: KycScope, id: string) => ['kyc-files', scope, id] as const,
  clients: (q: SearchQuery) => ['bo', 'clients', q] as const,
  network: ['bo', 'network'] as const,
  agencies: (q: AgencyListQuery) => ['bo', 'network', 'agencies', q] as const,
  boAgency: (id: string) => ['bo', 'network', 'agency', id] as const,
  boAgencyOperations: (id: string, page: number) => ['bo', 'network', 'agency', id, 'operations', page] as const,
  uvPosition: ['bo', 'network', 'position'] as const,
  uvRequests: (q: UvRequestListQuery) => ['bo', 'network', 'requests', q] as const,
  boWallet: (userId: string) => ['bo', 'wallets', userId] as const,
  boWalletOperations: (userId: string, page: number) => ['bo', 'wallets', userId, 'operations', page] as const,
  merchants: ['bo', 'merchants'] as const,
  merchantList: (page: number) => ['bo', 'merchants', page] as const,
  tariffs: ['bo', 'tariffs'] as const,

  users: ['admin', 'users'] as const,
  userList: (q: UserListQuery) => ['admin', 'users', q] as const,
  collectionPoints: (country?: string) => ['admin', 'collection-points', country ?? 'all'] as const,
  payoutOptions: ['admin', 'payout-options'] as const,
}
