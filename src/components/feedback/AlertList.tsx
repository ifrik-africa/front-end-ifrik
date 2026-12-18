// Alertes du tableau de bord (files en retard, éléments à traiter)
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Icon } from '../brand/Icon'
import type { IconName } from '../brand/icons'
import './AlertList.css'

export interface AlertItem {
  key: string
  tone?: 'amber' | 'red'
  icon: IconName
  title: ReactNode
  text?: ReactNode
  to?: string
}

export function AlertList({ items }: { items: AlertItem[] }) {
  return (
    <ul className="alerts">
      {items.map((a) => (
        <li key={a.key} className={a.tone ? `alert alert--${a.tone}` : 'alert'}>
          <span data-icon="">
            <Icon name={a.icon} />
          </span>
          <div>
            <strong>{a.to ? <Link to={a.to}>{a.title}</Link> : a.title}</strong>
            {a.text && <p>{a.text}</p>}
          </div>
        </li>
      ))}
    </ul>
  )
}
