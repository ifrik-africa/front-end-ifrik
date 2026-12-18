// Journal horodaté (chronologie, historique, notes internes)
import type { ReactNode } from 'react'
import { formatStamp } from '../../utils/format'
import './Journal.css'

export interface JournalEntry {
  key: string | number
  at: string
  who?: ReactNode
  text: ReactNode
  /** note interne : jamais visible du client */
  internal?: boolean
}

export function Journal({ entries }: { entries: JournalEntry[] }) {
  return (
    <ul className="audit">
      {entries.map((e) => (
        <li key={e.key} className={e.internal ? 'is-internal' : undefined}>
          <time dateTime={e.at}>{formatStamp(e.at)}</time>
          <div>
            {e.who && <span className="audit__who">{e.who}</span>}
            {e.internal && <span className="audit__tag">Interne</span>}
            {e.text}
          </div>
        </li>
      ))}
    </ul>
  )
}
