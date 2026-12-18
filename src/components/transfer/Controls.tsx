// Liste de contrôles (fait, en attente, bloquant) avant une création ou une soumission
import { Icon } from '../brand/Icon'
import './Controls.css'

export interface Control {
  key: string
  label: string
  state: 'ok' | 'pending' | 'bad'
}

const ICON = { ok: 'check', pending: 'clock', bad: 'alert' } as const

export function Controls({ items, label }: { items: Control[]; label: string }) {
  return (
    <ul className="controls" aria-label={label}>
      {items.map((c) => (
        <li key={c.key} className={c.state}>
          <Icon name={ICON[c.state]} />
          {c.label}
        </li>
      ))}
    </ul>
  )
}
