// Bouton « Copier » (coordonnées de dépôt, référence)
import { useState } from 'react'
import { Icon } from '../brand/Icon'
import './CopyButton.css'

/** presse-papiers ; sans HTTPS, navigator.clipboard n'existe pas : copie par une zone de texte temporaire */
async function writeText(value: string): Promise<void> {
  if (navigator.clipboard) return navigator.clipboard.writeText(value)
  const focused = document.activeElement instanceof HTMLElement ? document.activeElement : null
  const area = document.createElement('textarea')
  area.value = value
  area.readOnly = true
  Object.assign(area.style, { position: 'fixed', top: '0', opacity: '0' })
  document.body.append(area)
  area.select()
  area.setSelectionRange(0, value.length)
  const copied = document.execCommand('copy')
  area.remove()
  focused?.focus()
  if (!copied) throw new Error('Copie refusée par le navigateur')
}

export function CopyButton({ value, label = 'Copier' }: { value: string; label?: string }) {
  const [done, setDone] = useState(false)

  async function copy() {
    try {
      await writeText(value)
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
