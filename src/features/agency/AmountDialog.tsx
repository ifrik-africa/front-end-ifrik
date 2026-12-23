// Saisie d'un montant (demande, retour ou vente d'UV, conversion de commissions, seuil d'alerte)
// avec une référence de versement facultative ou obligatoire
import { useState, type ReactNode } from 'react'
import { errorMessage, fieldErrors } from '../../api/errors'
import { Button } from '../../components/actions/Button'
import { Notice } from '../../components/feedback/Notice'
import { Field } from '../../components/forms/Field'
import { AmountInput } from '../../components/forms/inputs'
import { Dialog } from '../../components/overlays/Dialog'
import { formatAmount, formatXaf, parseAmount, typedAmount } from '../../utils/format'

export interface AmountValue {
  amountXaf: number
  reference?: string
}

interface AmountDialogProps {
  title: string
  description?: ReactNode
  amountLabel?: string
  amountHelp?: ReactNode
  initial?: number
  /** 0 accepté (ex. seuil d'alerte désactivé) */
  allowZero?: boolean
  max?: number
  reference?: 'optional' | 'required'
  referenceLabel?: string
  referenceHelp?: string
  confirmLabel: string
  variant?: 'primary' | 'gold'
  busy?: boolean
  error?: unknown
  onConfirm: (value: AmountValue) => void
  onClose: () => void
}

export function AmountDialog({
  title,
  description,
  amountLabel = 'Montant',
  amountHelp,
  initial,
  allowZero,
  max,
  reference,
  referenceLabel = 'Référence du versement',
  referenceHelp = 'Numéro du virement ou du reçu de versement.',
  confirmLabel,
  variant = 'primary',
  busy,
  error,
  onConfirm,
  onClose,
}: AmountDialogProps) {
  const [amount, setAmount] = useState(initial !== undefined ? formatAmount(initial) : '')
  const [ref, setRef] = useState('')
  const [touched, setTouched] = useState(false)

  const value = parseAmount(amount)
  const apiErrors = fieldErrors(error)
  const amountError =
    (touched && (value === null || (!allowZero && value === 0)) ? 'Indiquez un montant.' : undefined) ??
    (touched && max !== undefined && value !== null && value > max ? `Au plus ${formatXaf(max)}.` : undefined) ??
    apiErrors.amountXaf ??
    apiErrors.lowBalanceThresholdXaf
  const refError =
    (touched && reference === 'required' && !ref.trim() ? 'La référence est obligatoire.' : undefined) ??
    apiErrors.paymentReference
  const global = Boolean(error) && !apiErrors.amountXaf && !apiErrors.lowBalanceThresholdXaf && !apiErrors.paymentReference

  function confirm() {
    setTouched(true)
    if (value === null || (!allowZero && value === 0) || (max !== undefined && value > max)) return
    if (reference === 'required' && !ref.trim()) return
    onConfirm({ amountXaf: value, reference: ref.trim() || undefined })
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
          <Button type="submit" variant={variant} busy={busy}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <Field label={amountLabel} help={amountHelp} error={amountError}>
        {(c) => (
          <AmountInput {...c} placeholder="0" value={amount} onChange={(e) => setAmount(typedAmount(e.target.value))} />
        )}
      </Field>
      {reference && (
        <Field label={referenceLabel} optional={reference === 'optional'} help={referenceHelp} error={refError}>
          {(c) => <input {...c} className="mono" maxLength={64} value={ref} onChange={(e) => setRef(e.target.value)} />}
        </Field>
      )}
      {global && (
        <Notice tone="red" live title="Opération impossible">
          {errorMessage(error)}
        </Notice>
      )}
    </Dialog>
  )
}
