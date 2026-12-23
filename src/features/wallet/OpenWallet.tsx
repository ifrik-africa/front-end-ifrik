// Ouverture du portefeuille : choix du code PIN, réservée aux clients dont l'identité est validée
import { useState, type FormEvent } from 'react'
import { errorMessage, fieldErrors } from '../../api/errors'
import { useOpenWallet } from '../../api/wallet'
import { Button } from '../../components/actions/Button'
import { Notice } from '../../components/feedback/Notice'
import { Field } from '../../components/forms/Field'
import { FormSection, FormSheet } from '../../components/forms/FormSection'
import { PinInput } from '../../components/forms/PinInput'
import { Sheet } from '../../components/overlays/Sheet'
import { useToast } from '../../components/feedback/useToast'
import { Parties } from '../../components/transfer/Parties'

export function OpenWallet() {
  const [pin, setPin] = useState('')
  const [again, setAgain] = useState('')
  const [touched, setTouched] = useState(false)
  const mutation = useOpenWallet()
  const toast = useToast()

  const apiErrors = fieldErrors(mutation.error)
  const pinError = (touched && pin.length !== 5 ? 'Le code PIN doit contenir 5 chiffres.' : undefined) ?? apiErrors.pin
  const againError = touched && again !== pin ? 'Les deux codes ne sont pas identiques.' : undefined
  const globalError = mutation.error && !apiErrors.pin

  function submit(e: FormEvent) {
    e.preventDefault()
    setTouched(true)
    if (pin.length !== 5 || again !== pin) return
    mutation.mutate(pin, { onSuccess: () => toast.show('Votre portefeuille est ouvert.', 'ok') })
  }

  return (
    <Sheet title="Ouvrir mon portefeuille" hint="Gratuit, pour les clients dont l'identité est vérifiée">
      <form onSubmit={submit} noValidate>
        <FormSheet>
          <FormSection n={1} title="Ce que permet le portefeuille">
            <Parties
              items={[
                { role: 'Chez un agent IFRIK', name: 'Déposer et retirer des espèces', lines: ['Le retrait se confirme avec votre code PIN.'] },
                { role: 'Depuis votre téléphone', name: 'Envoyer à un proche, payer un marchand', lines: ['Dans votre pays, avec le nom du destinataire affiché avant de confirmer.'] },
                { role: 'Vers le Tchad ou le Cameroun', name: 'Régler vos transferts IFRIK', lines: ['Le dépôt est confirmé tout de suite.'] },
              ]}
            />
          </FormSection>
          <FormSection n={2} title="Choisir votre code PIN" last>
            {globalError && (
              <Notice tone="red" live title="Ouverture impossible">
                {errorMessage(mutation.error)}
              </Notice>
            )}
            <div className="row2">
              <Field label="Code PIN" help="5 chiffres, ni tous identiques, ni qui se suivent." error={pinError}>
                {(c) => <PinInput {...c} value={pin} onChange={setPin} placeholder="•••••" />}
              </Field>
              <Field label="Confirmer le code" error={againError}>
                {(c) => <PinInput {...c} value={again} onChange={setAgain} placeholder="•••••" />}
              </Field>
            </div>
            <Button type="submit" variant="gold" size="block" icon="wallet" busy={mutation.isPending}>
              Ouvrir mon portefeuille
            </Button>
          </FormSection>
        </FormSheet>
      </form>
    </Sheet>
  )
}
