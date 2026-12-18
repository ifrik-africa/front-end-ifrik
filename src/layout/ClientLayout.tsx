// Squelette de l'appli client : barre du haut avec navigation, écran courant
import { Outlet } from 'react-router'
import type { AuthUser } from '../api/types'
import { useSession } from '../auth/useSession'
import { ClientNav } from './ClientNav'
import { NotificationBell } from './NotificationBell'
import { DemoBadge, Topbar } from './Topbar'
import { UserBadge } from './UserBadge'
import './AppShell.css'

export function ClientLayout() {
  const session = useSession()
  const user = session?.user as AuthUser

  return (
    <div className="app app--client">
      <div className="main">
        <Topbar
          right={
            <>
              <DemoBadge />
              <NotificationBell />
              <UserBadge user={user} />
            </>
          }
        >
          <ClientNav />
        </Topbar>
        <Outlet />
      </div>
    </div>
  )
}
