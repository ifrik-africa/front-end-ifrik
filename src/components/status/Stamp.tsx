// Cachets : visa d'une étape, emplacement vide, petit cachet de tableau
import type { CSSProperties, ReactNode } from 'react'
import './Stamp.css'

type Tone = 'brown' | 'gold' | 'green' | 'red'

interface StampProps {
  title: ReactNode
  sub?: ReactNode
  by?: ReactNode
  date?: ReactNode
  /** sans ton : prend celui de l'étape ou du statut parent */
  tone?: Tone
  size?: 'sm' | 'md' | 'lg'
  /** inclinaison en degrés */
  tilt?: number
  /** tombe à l'affichage (juste après une action) */
  landing?: boolean
}

export function Stamp({ title, sub, by, date, tone, size = 'md', tilt, landing }: StampProps) {
  const cls = ['stamp', tone && `stamp--${tone}`, size !== 'md' && `stamp--${size}`, landing && 'is-landing'].filter(Boolean).join(' ')
  const style = tilt !== undefined ? ({ '--r': `${tilt}deg` } as CSSProperties) : undefined
  return (
    <div className={cls} style={style}>
      <span className="stamp__title">{title}</span>
      {sub && <span className="stamp__sub">{sub}</span>}
      {by && <span className="stamp__by">{by}</span>}
      {date && <span className="stamp__date">{date}</span>}
    </div>
  )
}

export function StampSlot({ children }: { children?: ReactNode }) {
  return <div className="stamp-slot">{children}</div>
}

export function MiniStamp({ tone, children }: { tone?: 'green' | 'red'; children: ReactNode }) {
  return <span className={tone ? `mini-stamp mini-stamp--${tone}` : 'mini-stamp'}>{children}</span>
}
