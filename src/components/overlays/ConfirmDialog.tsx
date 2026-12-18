// Confirmation d'une action sans motif (confirmer un dépôt, marquer payé…)
import type { ReactNode } from 'react'
import { errorMessage } from '../../api/errors'
import { Button } from '../actions/Button'
import { Notice } from '../feedback/Notice'
import { Dialog } from './Dialog'

interface ConfirmDialogProps {
  title: string
  description?: ReactNode
  confirmLabel: string
  variant?: 'primary' | 'gold'
  busy?: boolean
  error?: unknown
  onConfirm: () => void
  onClose: () => void
  children?: ReactNode
}

export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  variant = 'primary',
  busy,
  error,
  onConfirm,
  onClose,
  children,
}: ConfirmDialogProps) {
  const hasError = error !== undefined && error !== null
  return (
    <Dialog
      title={title}
      description={description}
      onClose={onClose}
      onSubmit={onConfirm}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={busy}>
            Retour
          </Button>
          <Button type="submit" variant={variant} busy={busy}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      {(children || hasError) && (
        <>
          {children}
          {hasError && (
            <Notice tone="red" live title="Action impossible">
              {errorMessage(error)}
            </Notice>
          )}
        </>
      )}
    </Dialog>
  )
}
