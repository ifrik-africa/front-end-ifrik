// Navigation du client : accueil, envoi, suivi, portefeuille, identité
import { NavLink } from 'react-router'
import { Icon } from '../components/brand/Icon'
import type { IconName } from '../components/brand/icons'
import './ClientNav.css'

const ITEMS: { to: string; label: string; icon: IconName; end?: boolean }[] = [
  { to: '/', label: 'Accueil', icon: 'dashboard', end: true },
  { to: '/envoyer', label: 'Envoyer', icon: 'plus' },
  { to: '/transferts', label: 'Mes transferts', icon: 'list' },
  { to: '/portefeuille', label: 'Portefeuille', icon: 'wallet' },
  { to: '/kyc', label: 'Identité', icon: 'id' },
]

export function ClientNav() {
  return (
    <nav className="cnav" aria-label="Navigation principale">
      {ITEMS.map((i) => (
        <NavLink key={i.to} to={i.to} end={i.end}>
          <Icon name={i.icon} />
          {i.label}
        </NavLink>
      ))}
    </nav>
  )
}
