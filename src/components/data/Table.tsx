// Tableau du registre ; une ligne cliquable ouvre le détail
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import './Table.css'

interface TableProps {
  head: ReactNode
  children: ReactNode
  /** file de traitement : lignes en fiches sur mobile */
  queue?: boolean
  sums?: boolean
  caption?: string
}

export function Table({ head, children, queue, sums, caption }: TableProps) {
  return (
    <div className={queue ? 'table-wrap queue' : 'table-wrap'}>
      <table className={sums ? 'register register--sums' : 'register'}>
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

/** qui (expéditeur → bénéficiaire) avec une ligne secondaire */
export function WhoCell({ main, sub }: { main: ReactNode; sub?: ReactNode }) {
  return (
    <td>
      <span className="who-line">{main}</span>
      {sub && <span className="sub">{sub}</span>}
    </td>
  )
}
