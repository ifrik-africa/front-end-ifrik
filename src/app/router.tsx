// Routes : écrans publics, appli client, back-office (opérateur et admin), administration (admin)
import { createBrowserRouter } from 'react-router'
import { AdminDemoPage } from '../features/admin/AdminDemoPage'
import { CollectionPointsPage } from '../features/admin/CollectionPointsPage'
import { CorridorsPage } from '../features/admin/CorridorsPage'
import { PayoutOptionsPage } from '../features/admin/PayoutOptionsPage'
import { UsersPage } from '../features/admin/UsersPage'
import { AuthLayout } from '../features/auth/AuthLayout'
import { LoginPage } from '../features/auth/LoginPage'
import { RegisterPage } from '../features/auth/RegisterPage'
import { ClientsPage } from '../features/backoffice/clients/ClientsPage'
import { DashboardPage } from '../features/backoffice/dashboard/DashboardPage'
import { BoKycListPage } from '../features/backoffice/kyc/BoKycListPage'
import { BoKycPage } from '../features/backoffice/kyc/BoKycPage'
import { BoReceiptPage } from '../features/backoffice/transfers/BoReceiptPage'
import { BoTransferPage } from '../features/backoffice/transfers/BoTransferPage'
import { BoTransfersPage } from '../features/backoffice/transfers/BoTransfersPage'
import { DepositsPage } from '../features/backoffice/transfers/DepositsPage'
import { HomePage } from '../features/home/HomePage'
import { KycPage } from '../features/kyc/KycPage'
import { NotificationsPage } from '../features/notifications/NotificationsPage'
import { NewTransferPage } from '../features/transfers/new/NewTransferPage'
import { ReceiptPage } from '../features/transfers/ReceiptPage'
import { TransferPage } from '../features/transfers/TransferPage'
import { TransfersPage } from '../features/transfers/TransfersPage'
import { BackofficeLayout } from '../layout/BackofficeLayout'
import { ClientLayout } from '../layout/ClientLayout'
import { PublicOnly, RequireRole } from './RequireRole'
import { RouteError } from './RouteError'

export const router = createBrowserRouter([
  {
    errorElement: <RouteError />,
    children: [
      {
        element: <PublicOnly />,
        children: [
          {
            element: <AuthLayout />,
            children: [
              { path: '/connexion', element: <LoginPage /> },
              { path: '/inscription', element: <RegisterPage /> },
            ],
          },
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
              { path: '/notifications', element: <NotificationsPage /> },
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
