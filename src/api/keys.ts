// Clés du cache de requêtes, une famille par module de l'API
import type {
  AgencyListQuery,
  KycListQuery,
  NotificationListQuery,
  SearchQuery,
  TransferListQuery,
  UserListQuery,
  UvRequestListQuery,
} from './types'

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
  myUvOperations: (page: number) => ['agency', 'operations', page] as const,
  myUvRequests: (page: number) => ['agency', 'requests', page] as const,
  myCommissions: (page: number) => ['agency', 'commissions', page] as const,

  partner: ['partner'] as const,
  agents: ['partner', 'agents'] as const,
  agent: (id: string) => ['partner', 'agents', id] as const,
  agentOperations: (id: string, page: number) => ['partner', 'agents', id, 'operations', page] as const,
  agentRequests: (q: UvRequestListQuery) => ['partner', 'requests', q] as const,

  desk: ['desk'] as const,
  deskTransfer: (reference: string) => ['desk', 'transfer', reference] as const,
  deskWithdrawals: (page: number) => ['desk', 'withdrawals', page] as const,

  dashboard: ['bo', 'dashboard'] as const,
  boTransfers: ['bo', 'transfers'] as const,
  boTransferList: (q: TransferListQuery) => ['bo', 'transfers', 'list', q] as const,
  boTransfer: (id: string) => ['bo', 'transfers', id] as const,
  boKyc: ['bo', 'kyc'] as const,
  boKycList: (q: KycListQuery) => ['bo', 'kyc', 'list', q] as const,
  boKycFile: (id: string) => ['bo', 'kyc', id] as const,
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
