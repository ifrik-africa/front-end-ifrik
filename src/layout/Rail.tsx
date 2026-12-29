// Rail : navigation par groupes selon l'espace (back-office, super partenaire, guichet), compteurs des files à traiter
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
  /** super partenaire habilité à décider des dossiers KYC de ses agents */
  kycApproval?: boolean
  /** demandes d'UV en attente de décision */
  uvRequests?: number
}

const PRODUCT: Partial<Record<Role, string>> = { AGENT: 'Guichet', SUPER_PARTNER: 'Super partenaire' }

function agencyItems(base: string): NavItem[] {
  return [
    { to: `${base}/uv`, label: 'Mes UV', icon: 'cash' },
    { to: `${base}/commissions`, label: 'Commissions', icon: 'percent' },
  ]
}

function groups({ role, depositsToVerify, kycToReview, kycApproval, uvRequests }: RailProps): NavGroup[] {
  if (role === 'AGENT') {
    return [
      {
        title: 'Guichet',
        items: [
          { to: '/guichet', label: 'Accueil', icon: 'dashboard', end: true },
          { to: '/guichet/nouvelle-demande', label: 'Nouvelle demande', icon: 'plus' },
          { to: '/guichet/demandes', label: 'Demandes de transfert', icon: 'list' },
          { to: '/guichet/clients', label: 'Clients', icon: 'users' },
          { to: '/guichet/transferts', label: 'Transferts en espèces', icon: 'transfer' },
          { to: '/guichet/portefeuilles', label: 'Portefeuilles clients', icon: 'wallet' },
        ],
      },
      { title: 'Mon agence', items: agencyItems('/guichet') },
    ]
  }
  if (role === 'SUPER_PARTNER') {
    return [
      { title: 'Pilotage', items: [{ to: '/partenaire', label: 'Tableau de bord', icon: 'dashboard', end: true }] },
      {
        title: 'Mon réseau',
        items: [
          { to: '/partenaire/agents', label: 'Agents', icon: 'network' },
          { to: '/partenaire/demandes', label: "Demandes d'UV", icon: 'payout', count: uvRequests },
          ...(kycApproval
            ? [{ to: '/partenaire/kyc', label: 'Dossiers KYC', icon: 'userCheck' as const, count: kycToReview }]
            : []),
        ],
      },
      { title: 'Mon agence', items: agencyItems('/partenaire') },
    ]
  }
  const list: NavGroup[] = [
    { title: 'Pilotage', items: [{ to: '/bo', label: 'Tableau de bord', icon: 'dashboard', end: true }] },
    {
      title: 'Traitement',
      items: [
        { to: '/bo/depots', label: 'Dépôts à vérifier', icon: 'cash', count: depositsToVerify },
        { to: '/bo/transferts', label: 'Transferts', icon: 'transfer' },
        { to: '/bo/kyc', label: 'Dossiers KYC', icon: 'userCheck', count: kycToReview },
        { to: '/bo/clients', label: 'Clients', icon: 'users' },
      ],
    },
    {
      title: 'Réseau',
      items: [
        { to: '/bo/reseau', label: 'Agences et UV', icon: 'network' },
        { to: '/bo/demandes-uv', label: "Demandes d'UV", icon: 'payout', count: uvRequests },
        { to: '/bo/marchands', label: 'Marchands', icon: 'cash' },
        { to: '/bo/bareme', label: 'Barème des opérations', icon: 'percent' },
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

export function Rail(props: RailProps) {
  const { role, open, onNavigate } = props
  return (
    <nav className={open ? 'rail is-open' : 'rail'} aria-label="Navigation principale" id="rail">
      <div className="rail__brand">
        <LogoWordmark className="rail__wordmark" />
        <span className="rail__product">{PRODUCT[role] ?? 'Back-office'}</span>
      </div>
      <div className="rail__nav">
        {groups(props).map((g) => (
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
