// Code PIN à 5 chiffres : saisie masquée, chiffres seulement
import type { InputHTMLAttributes } from 'react'
import './PinInput.css'

type PinInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> & {
  onChange: (value: string) => void
  length?: number
}

export function PinInput({ onChange, length = 5, ...rest }: PinInputProps) {
  return (
    <div className="input-pin">
      <input
        type="password"
        inputMode="numeric"
        autoComplete="off"
        maxLength={length}
        {...rest}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, length))}
      />
    </div>
  )
}
