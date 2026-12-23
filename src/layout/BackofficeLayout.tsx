// Squelette du back-office : rail, barre du haut, écran courant
import { useState } from 'react'
import { Outlet } from 'react-router'
import { useDashboard } from '../api/dashboard'
import { useUvRequests } from '../api/network'
import type { AuthUser } from '../api/types'
import { useSession } from '../auth/useSession'
import { Rail } from './Rail'
import { SearchBox } from './SearchBox'
import { DemoBadge, Topbar } from './Topbar'
import { UserBadge } from './UserBadge'
import './AppShell.css'

export function BackofficeLayout() {
  const session = useSession()
  const user = session?.user as AuthUser
  const [menuOpen, setMenuOpen] = useState(false)
  const { data: dashboard } = useDashboard()
  const { data: requests } = useUvRequests({ status: 'PENDING', page: 0, size: 1 }, 60_000)

  return (
    <div className="app">
      <Rail
        role={user.role}
        open={menuOpen}
        onNavigate={() => setMenuOpen(false)}
        depositsToVerify={dashboard?.depositsToVerify.count}
        kycToReview={dashboard?.kycToReview.count}
        uvRequests={requests?.totalElements}
      />
      {menuOpen && <div className="scrim" onClick={() => setMenuOpen(false)} aria-hidden="true" />}
      <div className="main">
        <Topbar
          onMenu={() => setMenuOpen((o) => !o)}
          menuOpen={menuOpen}
          right={
            <>
              <DemoBadge />
              <UserBadge user={user} />
            </>
          }
        >
          <SearchBox />
        </Topbar>
        <Outlet />
      </div>
    </div>
  )
}
