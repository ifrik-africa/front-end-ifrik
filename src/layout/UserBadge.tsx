// Utilisateur connecté et bouton de déconnexion
import { useNavigate } from 'react-router'
import { useLogout } from '../api/auth'
import type { AuthUser } from '../api/types'
import { Icon } from '../components/brand/Icon'
import { initials } from '../utils/format'
import { ROLE } from '../utils/labels'

export function UserBadge({ user }: { user: AuthUser }) {
  const logout = useLogout()
  const navigate = useNavigate()

  return (
    <>
      <div className="who">
        <span className="who__initials" aria-hidden="true">
          {initials(user.displayName)}
        </span>
        <span className="who__text">
          <strong>{user.displayName}</strong>
          <span>{ROLE[user.role]}</span>
        </span>
      </div>
      <button
        type="button"
        className="iconbtn"
        aria-label="Se déconnecter"
        title="Se déconnecter"
        disabled={logout.isPending}
        onClick={() => logout.mutate(undefined, { onSettled: () => navigate('/connexion', { replace: true }) })}
      >
        <Icon name="logout" />
      </button>
    </>
  )
}
