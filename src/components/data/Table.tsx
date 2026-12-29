// Tableau du registre ; une ligne cliquable ouvre le détail
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import './Table.css'

interface TableProps {
  head: ReactNode
  children: ReactNode
  /** file de traitement : lignes en fiches sur mobile */
  queue?: boolean
  caption?: string
  /** présentation propre à une liste (relevé) */
  className?: string
}

export function Table({ head, children, queue, caption, className }: TableProps) {
  // sans présentation propre : sur téléphone, une fiche par ligne avec l'intitulé de chaque valeur (data-label)
  const layout = queue ? 'queue' : !className && 'cards'
  return (
    <div className={['table-wrap', layout, className].filter(Boolean).join(' ')}>
      <table className="register">
        {caption && <caption className="sr">{caption}</caption>}
        <thead>
          <tr>{head}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}

interface RowProps {
  to?: string
  overdue?: boolean
  children: ReactNode
}

/** ligne : clic n'importe où pour ouvrir (le lien reste accessible au clavier dans la dernière cellule) */
export function Row({ to, overdue, children }: RowProps) {
  const navigate = useNavigate()
  return (
    <tr
      className={overdue ? 'is-overdue' : undefined}
      data-goto={to ? '' : undefined}
      onClick={
        to
          ? (e) => {
              if ((e.target as HTMLElement).closest('a, button')) return
              navigate(to)
            }
          : undefined
      }
    >
      {children}
    </tr>
  )
}

/** numéro (référence) et sa date en dessous */
export function NumCell({ main, sub }: { main: ReactNode; sub?: ReactNode }) {
  return (
    <td className="num">
      <b>{main}</b>
      {sub && <span>{sub}</span>}
    </td>
  )
}

interface WhoCellProps {
  main: ReactNode
  sub?: ReactNode
  /** intitulé affiché sur téléphone */
  label?: string
  /** sur téléphone, en haut à droite de la fiche */
  corner?: boolean
}

/** qui (expéditeur → bénéficiaire) avec une ligne secondaire */
export function WhoCell({ main, sub, label, corner }: WhoCellProps) {
  return (
    <td data-label={label} className={corner ? 'corner' : undefined}>
      <span className="who-line">{main}</span>
      {sub && <span className="sub">{sub}</span>}
    </td>
  )
}
