// Arrêté des compteurs (ligne de totaux en tête du tableau de bord)
import type { ReactNode } from 'react'
import './CounterLine.css'

export interface Counter {
  label: string
  value: ReactNode
  unit?: string
  note?: ReactNode
  warn?: boolean
}

export function CounterLine({ counters, label }: { counters: Counter[]; label: string }) {
  return (
    <section className="arrete" aria-label={label}>
      <dl className="arrete__line">
        {counters.map((c) => (
          <div key={c.label} className={c.warn ? 'is-warn' : undefined}>
            <dt>{c.label}</dt>
            <dd>
              {c.value}
              {c.unit && <small> {c.unit}</small>}
            </dd>
            {c.note && <span>{c.note}</span>}
          </div>
        ))}
      </dl>
    </section>
  )
}
