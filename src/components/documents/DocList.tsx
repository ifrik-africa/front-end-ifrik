// Liste de pièces (justificatifs de dépôt, documents KYC)
import type { ReactNode } from 'react'
import { Icon } from '../brand/Icon'
import './DocList.css'

export interface DocItem {
  key: string
  name: string
  meta?: ReactNode
  /** motif de refus */
  reason?: string | null
  replaced?: boolean
  aside?: ReactNode
}

export function DocList({ items }: { items: DocItem[] }) {
  return (
    <ul className="docs">
      {items.map((d) => (
        <li key={d.key} className={d.replaced ? 'is-replaced' : undefined}>
          <span data-icon="">
            <Icon name="file" />
          </span>
          <div>
            <strong>{d.name}</strong>
            {d.meta && <span>{d.meta}</span>}
          </div>
          {d.aside ?? <span />}
          {d.reason && <p className="docs__reason">Motif du refus : {d.reason}</p>}
        </li>
      ))}
    </ul>
  )
}
