// Confirmation par code PIN : envoi, paiement, retrait, transfert réglé par le portefeuille
import { useState, type ReactNode } from 'react'
import { Button } from '../../components/actions/Button'
import { Notice } from '../../components/feedback/Notice'
import { Field } from '../../components/forms/Field'
import { PinInput } from '../../components/forms/PinInput'
import { Dialog } from '../../components/overlays/Dialog'
import { pinErrorMessage } from './pinError'

interface PinDialogProps {
  title: string
  description?: ReactNode
  confirmLabel: string
  busy?: boolean
  error?: unknown
  onConfirm: (pin: string) => void
  onClose: () => void
  /** récapitulatif affiché au-dessus du code */
  children?: ReactNode
}

export function PinDialog({ title, description, confirmLabel, busy, error, onConfirm, onClose, children }: PinDialogProps) {
  const [pin, setPin] = useState('')
  const [touched, setTouched] = useState(false)
  const incomplete = pin.length !== 5
  const message = pinErrorMessage(error)

  function confirm() {
    setTouched(true)
    if (incomplete || busy) return
    onConfirm(pin)
    // champ vidé : une nouvelle saisie est demandée si le code est refusé
    setPin('')
    setTouched(false)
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
          <Button type="submit" variant="primary" icon="lock" busy={busy}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      {children}
      <Field
        label="Code PIN"
        help="Vos 5 chiffres. Ne les donnez à personne, pas même à un agent IFRIK."
        error={touched && incomplete ? 'Saisissez les 5 chiffres de votre code.' : undefined}
      >
        {(c) => <PinInput {...c} value={pin} onChange={setPin} placeholder="•••••" />}
      </Field>
      {message && (
        <Notice tone="red" live title="Opération refusée">
          {message}
        </Notice>
      )}
    </Dialog>
  )
}
