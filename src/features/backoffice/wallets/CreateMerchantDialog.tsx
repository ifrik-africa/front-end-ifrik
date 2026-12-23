// Création d'un marchand : les paiements à son code arrivent sur le portefeuille de son propriétaire
import { useState } from 'react'
import { useCreateMerchant } from '../../../api/boWallets'
import { errorCode, errorMessage, fieldErrors } from '../../../api/errors'
import { Button } from '../../../components/actions/Button'
import { Notice } from '../../../components/feedback/Notice'
import { useToast } from '../../../components/feedback/useToast'
import { Field } from '../../../components/forms/Field'
import { Dialog } from '../../../components/overlays/Dialog'

export function CreateMerchantDialog({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const mutation = useCreateMerchant()
  const toast = useToast()

  const errors = fieldErrors(mutation.error)
  if (errorCode(mutation.error) === 'RESOURCE_NOT_FOUND') {
    errors.ownerPhone ??= 'Aucun portefeuille IFRIK pour ce numéro.'
  }
  const global = Boolean(mutation.error) && !errors.name && !errors.ownerPhone

  function submit() {
    mutation.mutate(
      { name: name.trim(), ownerPhone: phone.replace(/\s/g, '') },
      {
        onSuccess: (m) => {
          toast.show(`${m.name} créé (code ${m.code}).`, 'ok')
          onClose()
        },
      },
    )
  }

  return (
    <Dialog
      title="Nouveau marchand"
      description="Le propriétaire doit avoir un portefeuille IFRIK : les paiements y arrivent. Le code marchand est attribué automatiquement."
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={mutation.isPending}>
            Annuler
          </Button>
          <Button type="submit" variant="primary" busy={mutation.isPending}>
            Créer le marchand
          </Button>
        </>
      }
    >
      {global && (
        <Notice tone="red" live title="Création impossible">
          {errorMessage(mutation.error)}
        </Notice>
      )}
      <Field label="Nom du commerce" error={errors.name}>
        {(c) => <input {...c} maxLength={120} value={name} onChange={(e) => setName(e.target.value)} />}
      </Field>
      <Field label="Téléphone du propriétaire" help="Numéro de son portefeuille IFRIK." error={errors.ownerPhone}>
        {(c) => <input {...c} type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />}
      </Field>
    </Dialog>
  )
}
