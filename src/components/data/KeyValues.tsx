// Données d'identité ou d'un transfert en libellé / valeur (deux colonnes)
import type { ReactNode } from 'react'
import './KeyValues.css'

export interface KeyValue {
  label: string
  value: ReactNode
  /** valeur obligatoire absente */
  missing?: boolean
}

export function KeyValues({ items }: { items: KeyValue[] }) {
  return (
    <dl className="kv">
      {items.map((i) => (
        <div key={i.label} className={i.missing ? 'is-missing' : undefined}>
          <dt>{i.label}</dt>
          <dd>{i.missing ? 'Manquant' : i.value}</dd>
        </div>
      ))}
    </dl>
  )
}
