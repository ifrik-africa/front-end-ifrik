// Identité et pièce du client : lecture, et correction par l'agent tant que le dossier est modifiable
import { useState, type SubmitEvent } from 'react'
import { useUpdateClient } from '../../../api/deskClients'
import { errorCode, errorMessage } from '../../../api/errors'
import { useCountries } from '../../../api/referentials'
import type { ClientCard } from '../../../api/types'
import { Button } from '../../../components/actions/Button'
import { KeyValues } from '../../../components/data/KeyValues'
import { Notice } from '../../../components/feedback/Notice'
import { useToast } from '../../../components/feedback/useToast'
import { focusFirstError } from '../../../components/forms/focusFirstError'
import { FormSheet } from '../../../components/forms/FormSection'
import { Sheet, SheetBody } from '../../../components/overlays/Sheet'
import { CustodyActions } from '../../../components/transfer/CustodyChain'
import { KycFields } from '../../kyc/form/KycFields'
import { fromFile, type KycForm } from '../../kyc/form/kycForm'
import { identityItems } from '../../kyc/shared/kycView'
import { cardErrors, missingFields, toIdentity, without } from './deskClient'

function IdentityForm({ card, onClose }: { card: ClientCard; onClose?: () => void }) {
  // valeurs reprises une seule fois : la relecture de la fiche n'efface pas la saisie
  const [form, setForm] = useState<KycForm>(() => fromFile(card))
  const [missing, setMissing] = useState<Record<string, string>>({})
  const { data: countries = [] } = useCountries()
  const update = useUpdateClient(card.id)
  const toast = useToast()
  const errors = { ...cardErrors(update.error), ...missing }

  function set(key: keyof KycForm, value: string) {
    setForm((f) => ({ ...f, [key]: value }))
    setMissing((m) => without(m, key))
    if (update.error) update.reset()
  }

  function submit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    const sheet = e.currentTarget
    const empty = missingFields(form)
    setMissing(empty)
    if (Object.keys(empty).length > 0) return focusFirstError(sheet)
    update.mutate(toIdentity(form, card.version), {
      onSuccess: () => {
        toast.show('Fiche enregistrée.', 'ok')
        onClose?.()
      },
      onError: () => focusFirstError(sheet),
    })
  }

  return (
    <form onSubmit={submit} noValidate>
      <FormSheet>
        <KycFields
          form={form}
          set={set}
          countries={countries.filter((c) => c.active)}
          errors={errors}
          desk
          phoneLocked
        />
      </FormSheet>
      {update.error && (
        <SheetBody>
          <Notice tone="red" live title="Fiche non enregistrée">
            {errorCode(update.error) === 'VERSION_CONFLICT'
              ? 'La fiche a changé entre-temps. Fermez la saisie puis recommencez.'
              : Object.keys(errors).length > 0
                ? 'Vérifiez les champs signalés.'
                : errorMessage(update.error)}
          </Notice>
        </SheetBody>
      )}
      <CustodyActions>
        <Button type="submit" variant="primary" icon="check" busy={update.isPending}>
          Enregistrer la fiche
        </Button>
        {onClose && (
          <Button variant="ghost" disabled={update.isPending} onClick={onClose}>
            Fermer sans enregistrer
          </Button>
        )}
      </CustodyActions>
    </form>
  )
}

export function IdentitySheet({ card }: { card: ClientCard }) {
  // rien à lire (compte en ligne sans dossier) ou pièce expirée : la saisie est ouverte d'emblée
  const toFill = card.kyc.editable && (!card.lastName || card.kyc.expired)
  const [editing, setEditing] = useState(false)
  const open = card.kyc.editable && (editing || toFill)

  return (
    <Sheet
      title="Fiche du client"
      hint={open ? "Recopiez la pièce d'identité présentée" : undefined}
      aside={
        card.kyc.editable &&
        !open && (
          <Button variant="ghost" size="sm" onClick={() => setEditing(true)}>
            Corriger
          </Button>
        )
      }
    >
      {open ? (
        <IdentityForm card={card} onClose={toFill ? undefined : () => setEditing(false)} />
      ) : (
        <KeyValues items={identityItems(card, true)} />
      )}
    </Sheet>
  )
}
