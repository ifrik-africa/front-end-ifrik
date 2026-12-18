// Accès réservé : sans session → connexion ; mauvais rôle → son propre espace
import { Navigate, Outlet, useLocation } from 'react-router'
import type { Role } from '../api/types'
import { useSession } from '../auth/useSession'
import { homeFor } from './homeFor'

export function RequireRole({ roles }: { roles: Role[] }) {
  const session = useSession()
  const location = useLocation()

  if (!session) {
    return <Navigate to="/connexion" replace state={{ from: location.pathname + location.search }} />
  }
  if (!roles.includes(session.user.role)) {
    return <Navigate to={homeFor(session.user.role)} replace />
  }
  return <Outlet />
}

/** écrans publics (connexion, inscription) : déjà connecté → page demandée ou son espace */
export function PublicOnly() {
  const session = useSession()
  const location = useLocation()
  if (!session) return <Outlet />
  const from = (location.state as { from?: string } | null)?.from
  return <Navigate to={from ?? homeFor(session.user.role)} replace />
}
