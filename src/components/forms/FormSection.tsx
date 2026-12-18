// Formulaire en sections numérotées (devis, bénéficiaire, KYC, dépôt)
import type { ReactNode } from 'react'
import './FormSection.css'

export function FormSheet({ children }: { children: ReactNode }) {
  return <div className="form-sheet">{children}</div>
}

interface FormSectionProps {
  n?: number
  title: ReactNode
  last?: boolean
  children: ReactNode
}

export function FormSection({ n, title, last, children }: FormSectionProps) {
  return (
    <fieldset className={last ? 'fs fs--last' : 'fs'}>
      <legend>
        {n !== undefined && <span className="fs__n">{n}</span>}
        {title}
      </legend>
      {children}
    </fieldset>
  )
}
