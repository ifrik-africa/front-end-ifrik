// Carte (feuille du registre) avec en-tête, corps et pied
import type { HTMLAttributes, ReactNode } from 'react'
import './Sheet.css'

interface SheetProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title?: ReactNode
  hint?: ReactNode
  /** contenu à droite de l'en-tête (bouton, compteur, onglets) */
  aside?: ReactNode
  foot?: ReactNode
  as?: 'section' | 'aside' | 'div'
}

export function Sheet({ title, hint, aside, foot, as: Tag = 'section', className, children, ...rest }: SheetProps) {
  return (
    <Tag className={className ? `sheet ${className}` : 'sheet'} {...rest}>
      {(title || aside) && (
        <header className="sheet__head">
          <div>
            {title && <h2>{title}</h2>}
            {hint && <p className="sheet__hint">{hint}</p>}
          </div>
          {aside}
        </header>
      )}
      {children}
      {foot && <footer className="sheet__foot">{foot}</footer>}
    </Tag>
  )
}

export function SheetBody({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={className ? `sheet__body ${className}` : 'sheet__body'}>{children}</div>
}

/** compteur rouge (éléments en retard ou à traiter) */
export function CountBadge({ children }: { children: ReactNode }) {
  return <span className="count-badge">{children}</span>
}
