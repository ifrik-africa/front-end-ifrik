// Parties d'un transfert (expéditeur, bénéficiaire, réception)
import type { ReactNode } from 'react'
import './Parties.css'

export interface Party {
  role: string
  name: ReactNode
  lines?: ReactNode[]
}

export function Parties({ items, note }: { items: Party[]; note?: ReactNode }) {
  return (
    <>
      <ul className="parties">
        {items.map((p) => (
          <li key={p.role}>
            <p>{p.role}</p>
            <strong>{p.name}</strong>
            {p.lines?.map((l, i) => (
              <span key={i}>{l}</span>
            ))}
          </li>
        ))}
      </ul>
      {note && <p className="split-line">{note}</p>}
    </>
  )
}
