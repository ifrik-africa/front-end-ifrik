// Barre de filtres d'une liste
import type { FormEvent, ReactNode } from 'react'
import './Filters.css'

export function Filters({ children, onSubmit }: { children: ReactNode; onSubmit?: () => void }) {
  function submit(e: FormEvent) {
    e.preventDefault()
    onSubmit?.()
  }
  return (
    <form className="filters" role="search" onSubmit={submit}>
      {children}
    </form>
  )
}
