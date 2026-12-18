// Interrupteur (compte actif, corridor actif)
import type { InputHTMLAttributes } from 'react'
import './Switch.css'

type SwitchProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'role'> & { label: string; hideLabel?: boolean }

export function Switch({ label, hideLabel, ...rest }: SwitchProps) {
  return (
    <label className="switch">
      <input type="checkbox" role="switch" {...rest} />
      <span className={hideLabel ? 'sr' : undefined}>{label}</span>
    </label>
  )
}
