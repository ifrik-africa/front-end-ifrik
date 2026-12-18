// Conteneur d'un écran et grilles de mise en page
import type { ReactNode } from 'react'
import './Page.css'

export function Page({ children, narrow }: { children: ReactNode; narrow?: boolean }) {
  return (
    <main className={narrow ? 'view view--narrow' : 'view'} id="contenu">
      {children}
    </main>
  )
}

type GridKind = 'dash' | 'detail' | 'new'

export function Grid({ kind, children }: { kind: GridKind; children: ReactNode }) {
  return <div className={`${kind}-grid`}>{children}</div>
}

export function Side({ kind, children }: { kind: 'dash' | 'detail'; children: ReactNode }) {
  return <div className={`${kind}-side`}>{children}</div>
}

/** colonne principale d'une grille (cartes empilées) */
export function Column({ children }: { children: ReactNode }) {
  return <div className="col">{children}</div>
}
