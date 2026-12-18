// Bouton « Copier » (coordonnées de dépôt, référence)
import { useState } from 'react'
import { Icon } from '../brand/Icon'
import './CopyButton.css'

export function CopyButton({ value, label = 'Copier' }: { value: string; label?: string }) {
  const [done, setDone] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setDone(true)
      setTimeout(() => setDone(false), 2000)
    } catch {
      setDone(false)
    }
  }

  return (
    <button type="button" className={done ? 'copy is-done' : 'copy'} onClick={copy} aria-live="polite">
      <Icon name={done ? 'check' : 'copy'} />
      {done ? 'Copié' : label}
    </button>
  )
}
