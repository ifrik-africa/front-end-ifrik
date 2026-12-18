// Rail du back-office : navigation par groupes, compteurs des files à traiter
import { Fragment } from 'react'
import { NavLink } from 'react-router'
import type { Role } from '../api/types'
import { Icon } from '../components/brand/Icon'
import type { IconName } from '../components/brand/icons'
import { LogoSymbol, LogoWordmark } from '../components/brand/Logo'
import './Rail.css'

interface NavItem {
  to: string
  label: string
  icon: IconName
  end?: boolean
  count?: number
}

interface NavGroup {
  title: string
  items: NavItem[]
}

interface RailProps {
  role: Role
  open: boolean
  onNavigate: () => void
  depositsToVerify?: number
  kycToReview?: number
}

function groups(role: Role, deposits?: number, kyc?: number): NavGroup[] {
  const list: NavGroup[] = [
    { title: 'Pilotage', items: [{ to: '/bo', label: 'Tableau de bord', icon: 'dashboard', end: true }] },
    {
      title: 'Traitement',
      items: [
        { to: '/bo/depots', label: 'Dépôts à vérifier', icon: 'cash', count: deposits },
        { to: '/bo/transferts', label: 'Transferts', icon: 'transfer' },
        { to: '/bo/kyc', label: 'Dossiers KYC', icon: 'userCheck', count: kyc },
        { to: '/bo/clients', label: 'Clients', icon: 'users' },
      ],
    },
  ]
  if (role === 'ADMIN') {
    list.push({
      title: 'Administration',
      items: [
        { to: '/bo/admin/comptes', label: 'Comptes', icon: 'shield' },
        { to: '/bo/admin/corridors', label: 'Corridors et frais', icon: 'route' },
        { to: '/bo/admin/collecte', label: 'Points de collecte', icon: 'pin' },
        { to: '/bo/admin/reception', label: 'Modes de réception', icon: 'wallet' },
        { to: '/bo/admin/demo', label: 'Démonstration', icon: 'refresh' },
      ],
    })
  }
  return list
}

export function Rail({ role, open, onNavigate, depositsToVerify, kycToReview }: RailProps) {
  return (
    <nav className={open ? 'rail is-open' : 'rail'} aria-label="Navigation principale" id="rail">
      <div className="rail__brand">
        <LogoWordmark className="rail__wordmark" />
        <span className="rail__product">Back-office</span>
      </div>
      <div className="rail__nav">
        {groups(role, depositsToVerify, kycToReview).map((g) => (
          <Fragment key={g.title}>
            <span className="rail__group">{g.title}</span>
            {g.items.map((i) => (
              <NavLink key={i.to} to={i.to} end={i.end} onClick={onNavigate}>
                <Icon name={i.icon} />
                {i.label}
                {i.count !== undefined && i.count > 0 && (
                  <span className="rail__count rail__count--hot" aria-label={`${i.count} à traiter`}>
                    {i.count}
                  </span>
                )}
              </NavLink>
            ))}
          </Fragment>
        ))}
      </div>
      <div className="rail__foot">
        <LogoSymbol className="rail__symbol" />
      </div>
    </nav>
  )
}
