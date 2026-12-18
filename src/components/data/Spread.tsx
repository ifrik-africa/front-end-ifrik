// Répartition par statut (barre + légende)
import type { CSSProperties } from 'react'
import './Spread.css'

export interface SpreadItem {
  status: string
  label: string
  count: number
}

export function Spread({ items, label }: { items: SpreadItem[]; label: string }) {
  const shown = items.filter((i) => i.count > 0)
  return (
    <div className="spread">
      <div className="spread__bar" role="img" aria-label={label}>
        {shown.map((i) => (
          <i key={i.status} data-status={i.status} style={{ '--n': i.count } as CSSProperties} />
        ))}
      </div>
      <ul className="spread__legend">
        {items.map((i) => (
          <li key={i.status} data-status={i.status}>
            <i className="dot" aria-hidden="true" />
            {i.label}
            <b>{i.count}</b>
          </li>
        ))}
      </ul>
    </div>
  )
}
