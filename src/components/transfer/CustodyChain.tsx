// Registre de garde : étapes successives avec leur visa (cachet ou emplacement vide)
import type { ReactNode } from 'react'
import { Icon } from '../brand/Icon'
import './CustodyChain.css'

export type StepState = 'done' | 'current' | 'todo' | 'warn' | 'failed'

export interface CustodyCheck {
  label: string
  ok: boolean
}

export interface CustodyStep {
  key: string
  title: string
  text?: ReactNode
  /** motif visible du client (refus, complément, annulation, rejet) */
  reason?: string | null
  state: StepState
  checks?: CustodyCheck[]
  visa?: ReactNode
}

export function CustodyChain({ steps }: { steps: CustodyStep[] }) {
  return (
    <ol className="chain">
      {steps.map((s, i) => (
        <li key={s.key} className={`step is-${s.state}`} aria-current={s.state === 'current' ? 'step' : undefined}>
          <span className="step__n" aria-hidden="true">
            {s.state === 'done' ? '✓' : i + 1}
          </span>
          <div className="step__body">
            <strong>{s.title}</strong>
            {s.text && <p>{s.text}</p>}
            {s.reason && <p className="step__reason">Motif : {s.reason}</p>}
            {s.checks && s.checks.length > 0 && (
              <ul className="checks">
                {s.checks.map((c) => (
                  <li key={c.label} className={c.ok ? 'ok' : 'pending'}>
                    <Icon name={c.ok ? 'check' : 'clock'} />
                    {c.label}
                  </li>
                ))}
              </ul>
            )}
          </div>
          {s.visa}
        </li>
      ))}
    </ol>
  )
}

/** zone des actions sous le registre */
export function CustodyActions({ text, children }: { text?: ReactNode; children: ReactNode }) {
  return (
    <div className="custody__actions">
      {children}
      {text && <p>{text}</p>}
    </div>
  )
}
