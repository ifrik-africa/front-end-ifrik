// Squelette des espaces du réseau (guichet de l'agent, super partenaire) : rail, barre du haut, écran courant
import { useState } from 'react'
import { Outlet } from 'react-router'
import { useAgentRequests } from '../api/partner'
import type { AuthUser } from '../api/types'
import { useSession } from '../auth/useSession'
import { NotificationBell } from './NotificationBell'
import { Rail } from './Rail'
import { SearchBox } from './SearchBox'
import { DemoBadge, Topbar } from './Topbar'
import { UserBadge } from './UserBadge'
import './AppShell.css'

export function AgencyLayout() {
  const session = useSession()
  const user = session?.user as AuthUser
  const partner = user.role === 'SUPER_PARTNER'
  const base = partner ? '/partenaire' : '/guichet'
  const [menuOpen, setMenuOpen] = useState(false)
  const { data: requests } = useAgentRequests({ status: 'PENDING', page: 0, size: 1 }, partner)

  return (
    <div className="app">
      <Rail
        role={user.role}
        open={menuOpen}
        onNavigate={() => setMenuOpen(false)}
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
              <NotificationBell to={`${base}/notifications`} />
              <UserBadge user={user} />
            </>
          }
        >
          {!partner && <SearchBox to="/guichet/transferts" param="ref" placeholder="Référence du transfert (IFK-…)" />}
        </Topbar>
        <Outlet />
      </div>
    </div>
  )
}
