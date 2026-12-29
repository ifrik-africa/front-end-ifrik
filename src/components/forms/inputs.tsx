// Variantes de saisie du thème : liste déroulante, montant, préfixe, icône
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react'
import { Icon } from '../brand/Icon'
import type { IconName } from '../brand/icons'
import './Field.css'

type InputProps = InputHTMLAttributes<HTMLInputElement>

export function Select({ children, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & { children: ReactNode }) {
  return (
    <div className="select">
      <select {...rest}>{children}</select>
      <Icon name="chevronDown" />
    </div>
  )
}

/** montant en FCFA (chiffres, espaces de milliers à l'affichage) */
export function AmountInput({ unit = 'FCFA', ...rest }: InputProps & { unit?: string }) {
  return (
    <div className="input-suffix input-amount">
      <input inputMode="numeric" autoComplete="off" {...rest} />
      <span aria-hidden="true">{unit}</span>
    </div>
  )
}

/** champ avec unité à droite (%, j…) */
export function SuffixInput({ suffix, ...rest }: InputProps & { suffix: string }) {
  return (
    <div className="input-suffix">
      <input {...rest} />
      <span aria-hidden="true">{suffix}</span>
    </div>
  )
}

/** téléphone avec l'indicatif du pays */
export function PrefixInput({ prefix, ...rest }: InputProps & { prefix: string }) {
  return (
    <div className="input-prefix">
      <span aria-hidden="true">{prefix}</span>
      <input {...rest} />
    </div>
  )
}

export function IconInput({ icon, ...rest }: InputProps & { icon: IconName }) {
  return (
    <div className="input-icon">
      <Icon name={icon} />
      <input {...rest} />
    </div>
  )
}
