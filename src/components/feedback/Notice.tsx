// Notices (motif, remboursement à prévoir, conflit de version) et mention démonstration
import type { ReactNode } from 'react'
import { Icon } from '../brand/Icon'
import type { IconName } from '../brand/icons'
import './Notice.css'

type Tone = 'info' | 'gold' | 'amber' | 'green' | 'red'

const ICON: Record<Tone, IconName> = { info: 'info', gold: 'clock', amber: 'alert', green: 'check', red: 'alert' }

interface NoticeProps {
  tone?: Tone
  title?: ReactNode
  children?: ReactNode
  actions?: ReactNode
  /** annoncée aux lecteurs d'écran (erreurs) */
  live?: boolean
}

export function Notice({ tone = 'info', title, children, actions, live }: NoticeProps) {
  return (
    <div className={tone === 'info' ? 'notice' : `notice notice--${tone}`} role={live ? 'alert' : undefined}>
      <Icon name={ICON[tone]} />
      <div>
        {title && <strong>{title}</strong>}
        {children && <p>{children}</p>}
      </div>
      {actions && <div className="notice__actions">{actions}</div>}
    </div>
  )
}

/** mention obligatoire sur les coordonnées de dépôt (texte fourni par l'API) */
export function DemoNotice({ children }: { children: ReactNode }) {
  return (
    <p className="demo-notice" role="note">
      {children}
    </p>
  )
}

/** « Brouillon enregistré » */
export function DraftState({ children }: { children: ReactNode }) {
  return (
    <span className="draft-state" aria-live="polite">
      <Icon name="check" />
      {children}
    </span>
  )
}
