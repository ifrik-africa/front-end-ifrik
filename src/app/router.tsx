// Routes : écrans publics, appli client (transferts, portefeuille), guichet de l'agent, espace du super partenaire,
// back-office (opérateur et admin), administration (admin)
import { createBrowserRouter } from 'react-router'
import { AdminDemoPage } from '../features/admin/AdminDemoPage'
import { CommissionsPage } from '../features/agency/CommissionsPage'
import { UvPage } from '../features/agency/UvPage'
import { AgentHomePage } from '../features/agent/AgentHomePage'
import { DeskTransferPage } from '../features/agent/DeskTransferPage'
import { DeskWalletsPage } from '../features/agent/DeskWalletsPage'
import { ClientCardPage } from '../features/agent/clients/ClientCardPage'
import { DeskClientsPage } from '../features/agent/clients/DeskClientsPage'
import { NewClientPage } from '../features/agent/clients/NewClientPage'
import { NewRequestPage } from '../features/agent/requests/NewRequestPage'
import { RequestPage } from '../features/agent/requests/RequestPage'
import { RequestsPage } from '../features/agent/requests/RequestsPage'
import { CollectionPointsPage } from '../features/admin/CollectionPointsPage'
import { CorridorsPage } from '../features/admin/CorridorsPage'
import { PayoutOptionsPage } from '../features/admin/PayoutOptionsPage'
import { UsersPage } from '../features/admin/UsersPage'
import { AuthLayout } from '../features/auth/AuthLayout'
import { LoginCallbackPage } from '../features/auth/LoginCallbackPage'
import { LoginPage } from '../features/auth/LoginPage'
import { RegisterPage } from '../features/auth/RegisterPage'
import { ClientsPage } from '../features/backoffice/clients/ClientsPage'
import { DashboardPage } from '../features/backoffice/dashboard/DashboardPage'
import { BoKycListPage } from '../features/backoffice/kyc/BoKycListPage'
import { AgencyPage } from '../features/backoffice/network/AgencyPage'
import { NetworkPage } from '../features/backoffice/network/NetworkPage'
import { TariffsPage } from '../features/backoffice/network/TariffsPage'
import { UvRequestsPage } from '../features/backoffice/network/UvRequestsPage'
import { BoKycPage } from '../features/backoffice/kyc/BoKycPage'
import { BoReceiptPage } from '../features/backoffice/transfers/BoReceiptPage'
import { BoTransferPage } from '../features/backoffice/transfers/BoTransferPage'
import { BoTransfersPage } from '../features/backoffice/transfers/BoTransfersPage'
import { DepositsPage } from '../features/backoffice/transfers/DepositsPage'
import { BoWalletPage } from '../features/backoffice/wallets/BoWalletPage'
import { MerchantsPage } from '../features/backoffice/wallets/MerchantsPage'
import { HomePage } from '../features/home/HomePage'
import { KycPage } from '../features/kyc/KycPage'
import { NotificationsPage } from '../features/notifications/NotificationsPage'
import { AgentPage } from '../features/partner/AgentPage'
import { AgentRequestsPage } from '../features/partner/AgentRequestsPage'
import { AgentsPage } from '../features/partner/AgentsPage'
import { PartnerHomePage } from '../features/partner/PartnerHomePage'
import { NewTransferPage } from '../features/transfers/new/NewTransferPage'
import { ReceiptPage } from '../features/transfers/ReceiptPage'
import { TransferPage } from '../features/transfers/TransferPage'
import { TransfersPage } from '../features/transfers/TransfersPage'
import { WalletPage } from '../features/wallet/WalletPage'
import { WalletPayment } from '../features/wallet/WalletPayment'
import { AgencyLayout } from '../layout/AgencyLayout'
import { BackofficeLayout } from '../layout/BackofficeLayout'
import { ClientLayout } from '../layout/ClientLayout'
import { PublicOnly, RequireRole } from './RequireRole'
import { Root } from './Root'
import { RouteError } from './RouteError'

export const router = createBrowserRouter([
  {
    element: <Root />,
    errorElement: <RouteError />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          {
            element: <PublicOnly />,
            children: [
              { path: '/connexion', element: <LoginPage /> },
              { path: '/inscription', element: <RegisterPage /> },
            ],
          },
          { path: '/connexion/retour', element: <LoginCallbackPage /> },
        ],
      },
      {
        element: <RequireRole roles={['CLIENT']} />,
        children: [
          {
            element: <ClientLayout />,
            errorElement: <RouteError />,
            children: [
              { path: '/', element: <HomePage /> },
              { path: '/kyc', element: <KycPage /> },
              { path: '/envoyer', element: <NewTransferPage /> },
              { path: '/transferts', element: <TransfersPage /> },
              { path: '/transferts/:id', element: <TransferPage /> },
              { path: '/transferts/:id/recu', element: <ReceiptPage /> },
              { path: '/portefeuille', element: <WalletPage /> },
              { path: '/portefeuille/envoyer', element: <WalletPayment key="p2p" kind="p2p" /> },
              { path: '/portefeuille/payer', element: <WalletPayment key="merchant" kind="merchant" /> },
              { path: '/notifications', element: <NotificationsPage /> },
            ],
          },
        ],
      },
      {
        element: <RequireRole roles={['AGENT']} />,
        children: [
          {
            path: '/guichet',
            element: <AgencyLayout />,
            errorElement: <RouteError />,
            children: [
              { index: true, element: <AgentHomePage /> },
              { path: 'nouvelle-demande', element: <NewRequestPage /> },
              { path: 'demandes', element: <RequestsPage /> },
              { path: 'demandes/:reference', element: <RequestPage /> },
              { path: 'clients', element: <DeskClientsPage /> },
              { path: 'clients/nouveau', element: <NewClientPage /> },
              { path: 'clients/:id', element: <ClientCardPage /> },
              { path: 'transferts', element: <DeskTransferPage /> },
              { path: 'portefeuilles', element: <DeskWalletsPage /> },
              { path: 'uv', element: <UvPage /> },
              { path: 'commissions', element: <CommissionsPage /> },
              { path: 'notifications', element: <NotificationsPage /> },
            ],
          },
        ],
      },
      {
        element: <RequireRole roles={['SUPER_PARTNER']} />,
        children: [
          {
            path: '/partenaire',
            element: <AgencyLayout />,
            errorElement: <RouteError />,
            children: [
              { index: true, element: <PartnerHomePage /> },
              { path: 'agents', element: <AgentsPage /> },
              { path: 'agents/:id', element: <AgentPage /> },
              { path: 'demandes', element: <AgentRequestsPage /> },
              { path: 'kyc', element: <BoKycListPage scope="partner" /> },
              { path: 'kyc/:id', element: <BoKycPage scope="partner" /> },
              { path: 'uv', element: <UvPage /> },
              { path: 'commissions', element: <CommissionsPage /> },
              { path: 'notifications', element: <NotificationsPage /> },
            ],
          },
        ],
      },
      {
        element: <RequireRole roles={['OPERATOR', 'ADMIN']} />,
        children: [
          {
            path: '/bo',
            element: <BackofficeLayout />,
            errorElement: <RouteError />,
            children: [
              { index: true, element: <DashboardPage /> },
              { path: 'depots', element: <DepositsPage /> },
              { path: 'transferts', element: <BoTransfersPage /> },
              { path: 'transferts/:id', element: <BoTransferPage /> },
              { path: 'transferts/:id/recu', element: <BoReceiptPage /> },
              { path: 'kyc', element: <BoKycListPage /> },
              { path: 'kyc/:id', element: <BoKycPage /> },
              { path: 'clients', element: <ClientsPage /> },
              { path: 'clients/:userId/portefeuille', element: <BoWalletPage /> },
              { path: 'reseau', element: <NetworkPage /> },
              { path: 'reseau/:id', element: <AgencyPage /> },
              { path: 'demandes-uv', element: <UvRequestsPage /> },
              { path: 'marchands', element: <MerchantsPage /> },
              { path: 'bareme', element: <TariffsPage /> },
              {
                path: 'admin',
                element: <RequireRole roles={['ADMIN']} />,
                children: [
                  { path: 'comptes', element: <UsersPage /> },
                  { path: 'corridors', element: <CorridorsPage /> },
                  { path: 'collecte', element: <CollectionPointsPage /> },
                  { path: 'reception', element: <PayoutOptionsPage /> },
                  { path: 'demo', element: <AdminDemoPage /> },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
])
