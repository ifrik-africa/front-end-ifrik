// Clés du cache de requêtes, une famille par module de l'API
import type {
  KycListQuery,
  NotificationListQuery,
  SearchQuery,
  TransferListQuery,
  UserListQuery,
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

  dashboard: ['bo', 'dashboard'] as const,
  boTransfers: ['bo', 'transfers'] as const,
  boTransferList: (q: TransferListQuery) => ['bo', 'transfers', 'list', q] as const,
  boTransfer: (id: string) => ['bo', 'transfers', id] as const,
  boKyc: ['bo', 'kyc'] as const,
  boKycList: (q: KycListQuery) => ['bo', 'kyc', 'list', q] as const,
  boKycFile: (id: string) => ['bo', 'kyc', id] as const,
  clients: (q: SearchQuery) => ['bo', 'clients', q] as const,

  users: ['admin', 'users'] as const,
  userList: (q: UserListQuery) => ['admin', 'users', q] as const,
  collectionPoints: (country?: string) => ['admin', 'collection-points', country ?? 'all'] as const,
  payoutOptions: ['admin', 'payout-options'] as const,
}
