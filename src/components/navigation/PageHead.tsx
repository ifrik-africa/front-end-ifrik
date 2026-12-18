// En-tête de page : retour, titre, sous-titre, actions
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Icon } from '../brand/Icon'
import './PageHead.css'

interface PageHeadProps {
  title: ReactNode
  meta?: ReactNode
  actions?: ReactNode
  back?: { to: string; label: string }
  /** titre en chiffres (référence de transfert) */
  reference?: boolean
}

export function PageHead({ title, meta, actions, back, reference }: PageHeadProps) {
  return (
    <header className="pagehead">
      <div>
        {back && (
          <Link className="back" to={back.to}>
            <Icon name="arrowLeft" />
            {back.label}
          </Link>
        )}
        <h1 className={reference ? 'ref-title' : undefined}>{title}</h1>
        {meta && <div className="pagehead__meta">{meta}</div>}
      </div>
      {actions && <div className="pagehead__actions">{actions}</div>}
    </header>
  )
}
