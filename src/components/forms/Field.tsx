// Champ de formulaire : libellé, aide, erreur renvoyée par l'API ; l'enfant reçoit id et aria-*
import { useId, type ReactNode } from 'react'
import { Icon } from '../brand/Icon'
import './Field.css'

export interface FieldControlProps {
  id: string
  'aria-invalid'?: true
  'aria-describedby'?: string
}

interface FieldProps {
  label: ReactNode
  help?: ReactNode
  error?: string
  optional?: boolean
  small?: boolean
  className?: string
  children: (control: FieldControlProps) => ReactNode
}

export function Field({ label, help, error, optional, small, className, children }: FieldProps) {
  const id = useId()
  const helpId = help ? `${id}-help` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [helpId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className={['field', small && 'field--sm', error && 'is-invalid', className].filter(Boolean).join(' ')}>
      <label className="field__label" htmlFor={id}>
        {label}
        {optional && <i> (facultatif)</i>}
      </label>
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy })}
      {help && (
        <span className="field__help" id={helpId}>
          {help}
        </span>
      )}
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  )
}

export function FieldError({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <span className="field__error" id={id} role="alert">
      <Icon name="alert" />
      {children}
    </span>
  )
}

/** groupe de choix (radios, cases) avec sa légende */
export function FieldGroup({ legend, error, children }: { legend: ReactNode; error?: string; children: ReactNode }) {
  return (
    <fieldset className={error ? 'field field--group is-invalid' : 'field field--group'}>
      <legend className="field__label">{legend}</legend>
      {children}
      {error && <FieldError>{error}</FieldError>}
    </fieldset>
  )
}
