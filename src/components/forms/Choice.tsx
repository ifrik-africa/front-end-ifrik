// Choix radio en cartes (mode de réception, canal…) ; « à venir » listé mais non sélectionnable
import type { ReactNode } from 'react'
import './Choice.css'

export interface ChoiceOption<V extends string> {
  value: V
  title: string
  description?: ReactNode
  /** COMING_SOON : affiché mais grisé */
  comingSoon?: boolean
}

interface ChoicesProps<V extends string> {
  name: string
  options: ChoiceOption<V>[]
  value: V | null
  onChange: (value: V) => void
  label?: string
  /** groupe verrouillé (formulaire déjà envoyé) */
  disabled?: boolean
}

export function Choices<V extends string>({ name, options, value, onChange, label, disabled }: ChoicesProps<V>) {
  return (
    <div className="choices" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <label key={o.value} className="choice" data-availability={o.comingSoon ? 'COMING_SOON' : 'AVAILABLE'}>
          <input
            type="radio"
            name={name}
            value={o.value}
            checked={value === o.value}
            disabled={o.comingSoon || disabled}
            onChange={() => onChange(o.value)}
          />
          <span className="choice__body">
            <strong>{o.title}</strong>
            {o.description && <span>{o.description}</span>}
            {o.comingSoon && <span className="choice__tag">À venir</span>}
          </span>
        </label>
      ))}
    </div>
  )
}
