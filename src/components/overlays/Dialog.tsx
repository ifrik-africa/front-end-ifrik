// Fenêtre modale native (<dialog>), ouverte tant que le composant est affiché
import { useEffect, useRef, type FormEvent, type ReactNode } from 'react'
import './Dialog.css'

interface DialogProps {
  title: ReactNode
  description?: ReactNode
  onClose: () => void
  /** le contenu est un formulaire : Entrée valide */
  onSubmit?: () => void
  footer: ReactNode
  children?: ReactNode
}

export function Dialog({ title, description, onClose, onSubmit, footer, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const el = ref.current
    if (el && !el.open) el.showModal()
    return () => el?.close()
  }, [])

  function submit(e: FormEvent) {
    e.preventDefault()
    onSubmit?.()
  }

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby="dialog-title"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
    >
      <form onSubmit={submit} noValidate>
        <header className="dialog__head">
          <h2 id="dialog-title">{title}</h2>
          {description && <p>{description}</p>}
        </header>
        {children && <div className="dialog__body">{children}</div>}
        <footer className="dialog__foot">{footer}</footer>
      </form>
    </dialog>
  )
}
