// Panneau déroulant (notifications, compte) : se ferme au clic extérieur ou sur Échap
import { useEffect, useRef, useState, type ReactNode } from 'react'
import './Popover.css'

interface PopoverProps {
  /** bouton déclencheur ; reçoit l'état et la bascule */
  trigger: (props: { open: boolean; toggle: () => void }) => ReactNode
  children: (close: () => void) => ReactNode
  label: string
}

export function Popover({ trigger, children, label }: PopoverProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const close = () => setOpen(false)

  return (
    <div className="has-popover" ref={ref}>
      {trigger({ open, toggle: () => setOpen((o) => !o) })}
      {open && (
        <div className="popover" role="dialog" aria-label={label}>
          {children(close)}
        </div>
      )}
    </div>
  )
}
