// Décision avec motif (refus, complément, annulation, rejet) : motif obligatoire sauf mention contraire
import { useState } from 'react'
import { errorMessage, fieldErrors } from '../../api/errors'
import { Button } from '../actions/Button'
import { Field } from '../forms/Field'
import { Notice } from '../feedback/Notice'
import { Dialog } from './Dialog'

interface ReasonDialogProps {
  title: string
  description?: string
  confirmLabel: string
  danger?: boolean
  reasonRequired?: boolean
  reasonLabel?: string
  /** à qui le motif est montré */
  reasonHelp?: string
  busy?: boolean
  error?: unknown
  onConfirm: (reason: string) => void
  onClose: () => void
}

export function ReasonDialog({
  title,
  description,
  confirmLabel,
  danger,
  reasonRequired = true,
  reasonLabel = 'Motif',
  reasonHelp = 'Ce motif est visible par le client.',
  busy,
  error,
  onConfirm,
  onClose,
}: ReasonDialogProps) {
  const [reason, setReason] = useState('')
  const [touched, setTouched] = useState(false)
  const missing = reasonRequired && reason.trim() === ''
  const apiField = fieldErrors(error).reason
  const fieldError = (touched && missing ? 'Le motif est obligatoire.' : undefined) ?? apiField

  function confirm() {
    setTouched(true)
    if (!missing) onConfirm(reason.trim())
  }

  return (
    <Dialog
      title={title}
      description={description}
      onClose={onClose}
      onSubmit={confirm}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={busy}>
            Retour
          </Button>
          <Button type="submit" variant={danger ? 'danger' : 'primary'} busy={busy}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <Field
        label={reasonLabel}
        optional={!reasonRequired}
        help={reasonRequired ? reasonHelp : undefined}
        error={fieldError}
      >
        {(control) => (
          <textarea {...control} rows={4} value={reason} onChange={(e) => setReason(e.target.value)} maxLength={1000} />
        )}
      </Field>
      {error !== undefined && error !== null && !apiField && (
        <Notice tone="red" live title="Action impossible">
          {errorMessage(error)}
        </Notice>
      )}
    </Dialog>
  )
}
