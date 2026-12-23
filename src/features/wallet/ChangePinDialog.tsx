// Changer le code PIN, ou en choisir un nouveau après une réinitialisation par IFRIK
import { useState } from 'react'
import { fieldErrors } from '../../api/errors'
import type { Wallet } from '../../api/types'
import { useChangePin } from '../../api/wallet'
import { Button } from '../../components/actions/Button'
import { Notice } from '../../components/feedback/Notice'
import { Field } from '../../components/forms/Field'
import { PinInput } from '../../components/forms/PinInput'
import { Dialog } from '../../components/overlays/Dialog'
import { useToast } from '../../components/feedback/useToast'
import { pinErrorMessage } from './pinError'

export function ChangePinDialog({ wallet, onClose }: { wallet: Wallet; onClose: () => void }) {
  const choosing = wallet.pinStatus === 'TO_CHOOSE'
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [again, setAgain] = useState('')
  const [touched, setTouched] = useState(false)
  const mutation = useChangePin()
  const toast = useToast()

  const apiErrors = fieldErrors(mutation.error)
  const errors = {
    current: touched && !choosing && current.length !== 5 ? 'Saisissez votre code actuel.' : undefined,
    next: (touched && next.length !== 5 ? 'Le code PIN doit contenir 5 chiffres.' : undefined) ?? apiErrors.pin ?? apiErrors.newPin,
    again: touched && again !== next ? 'Les deux codes ne sont pas identiques.' : undefined,
  }
  const global = mutation.error && !apiErrors.pin && !apiErrors.newPin ? pinErrorMessage(mutation.error) : null

  function submit() {
    setTouched(true)
    if ((!choosing && current.length !== 5) || next.length !== 5 || again !== next) return
    mutation.mutate(
      { currentPin: choosing ? undefined : current, newPin: next },
      {
        onSuccess: () => {
          toast.show('Nouveau code PIN enregistré.', 'ok')
          onClose()
        },
        onError: () => setCurrent(''),
      },
    )
  }

  return (
    <Dialog
      title={choosing ? 'Choisir mon code PIN' : 'Changer mon code PIN'}
      description={
        choosing
          ? 'Votre code a été réinitialisé par IFRIK. Choisissez-en un nouveau pour utiliser votre portefeuille.'
          : '5 chiffres, ni tous identiques, ni qui se suivent.'
      }
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={mutation.isPending}>
            Annuler
          </Button>
          <Button type="submit" variant="primary" icon="lock" busy={mutation.isPending}>
            Enregistrer
          </Button>
        </>
      }
    >
      {!choosing && (
        <Field label="Code actuel" error={errors.current}>
          {(c) => <PinInput {...c} value={current} onChange={setCurrent} placeholder="•••••" />}
        </Field>
      )}
      <div className="row2">
        <Field label="Nouveau code" error={errors.next}>
          {(c) => <PinInput {...c} value={next} onChange={setNext} placeholder="•••••" />}
        </Field>
        <Field label="Confirmer" error={errors.again}>
          {(c) => <PinInput {...c} value={again} onChange={setAgain} placeholder="•••••" />}
        </Field>
      </div>
      {global && (
        <Notice tone="red" live title="Changement impossible">
          {global}
        </Notice>
      )}
    </Dialog>
  )
}
