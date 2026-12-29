// Contrôle d'identité au guichet : photos de la carte, consentements du client, remarque, envoi à l'approbation
import { useState } from 'react'
import { useRecordCheck, useUpdateClient } from '../../../api/deskClients'
import { errorCode, errorMessage } from '../../../api/errors'
import type { ClientCard, KycSide } from '../../../api/types'
import { Button } from '../../../components/actions/Button'
import { Notice } from '../../../components/feedback/Notice'
import { useToast } from '../../../components/feedback/useToast'
import { Checkbox } from '../../../components/forms/Checkbox'
import { Field } from '../../../components/forms/Field'
import { FormSection, FormSheet } from '../../../components/forms/FormSection'
import { Sheet, SheetBody } from '../../../components/overlays/Sheet'
import { Controls, type Control } from '../../../components/transfer/Controls'
import { CustodyActions } from '../../../components/transfer/CustodyChain'
import { CONSENT_AT_DESK } from '../../../utils/labels'
import { acceptedKeys, consentKey, fromFile } from '../../kyc/form/kycForm'
import { cardErrors, missingFields, toIdentity } from './deskClient'
import { IdentityDocuments } from './IdentityDocuments'

const NOTE_MAX = 1000

export function IdentityCheck({ card }: { card: ClientCard }) {
  const { kyc } = card
  const [given, setGiven] = useState<string[]>([])
  const [seen, setSeen] = useState(false)
  const [note, setNote] = useState('')
  const [error, setError] = useState<unknown>(null)
  const update = useUpdateClient(card.id)
  const record = useRecordCheck(card.id)
  const toast = useToast()

  const accepted = acceptedKeys(kyc)
  const agreed = (key: string) => accepted.has(key) || given.includes(key)
  const attached = (side: KycSide) => kyc.documents.some((d) => d.side === side)
  const errors = cardErrors(error)

  const controls: Control[] = [
    {
      key: 'card',
      label: 'Fiche complète',
      state: Object.keys(missingFields(fromFile(card))).length === 0 ? 'ok' : 'pending',
    },
    {
      key: 'documents',
      label: 'Recto et verso joints',
      state: attached('FRONT') && attached('BACK') ? 'ok' : 'pending',
    },
    {
      key: 'consents',
      label: 'Accord du client',
      state: kyc.requiredConsents.every((c) => agreed(consentKey(c))) ? 'ok' : 'pending',
    },
    { key: 'seen', label: 'Pièce originale vue', state: seen ? 'ok' : 'pending' },
  ]

  async function confirm() {
    setError(null)
    try {
      let version = card.version ?? 0
      // les accords du client sont enregistrés avec sa fiche, juste avant le contrôle
      const consents = kyc.requiredConsents.filter((c) => !accepted.has(consentKey(c)))
      if (consents.length > 0) {
        const saved = await update.mutateAsync(toIdentity(fromFile(card), card.version, consents))
        version = saved.version ?? version
      }
      await record.mutateAsync({ version, note: note.trim() || undefined })
      toast.show("Contrôle enregistré. Le dossier attend l'approbation.", 'ok')
      // le formulaire disparaît : retour en haut, sur le nouveau statut
      window.scrollTo(0, 0)
    } catch (err) {
      setError(err)
    }
  }

  return (
    <Sheet title="Vérification d'identité" hint="À faire en présence du client, pièce originale en main">
      <FormSheet>
        <IdentityDocuments card={card} errors={errors} />
        <FormSection n={2} title="Accord du client">
          {kyc.requiredConsents.map((c) => {
            const key = consentKey(c)
            return (
              <Checkbox
                key={key}
                checked={agreed(key)}
                disabled={accepted.has(key)}
                onChange={(e) =>
                  setGiven((keys) => (e.target.checked ? [...keys, key] : keys.filter((other) => other !== key)))
                }
              >
                {CONSENT_AT_DESK[c.code] ?? c.code}
              </Checkbox>
            )
          })}
        </FormSection>
        <FormSection n={3} title="Votre contrôle" last>
          <Checkbox checked={seen} onChange={(e) => setSeen(e.target.checked)}>
            J'ai vu la pièce originale et reconnu le client.
          </Checkbox>
          <Field label="Remarque" optional help="Lue par la personne qui approuve le dossier.">
            {(c) => (
              <textarea {...c} rows={2} maxLength={NOTE_MAX} value={note} onChange={(e) => setNote(e.target.value)} />
            )}
          </Field>
        </FormSection>
      </FormSheet>
      <Controls items={controls} label="Avant d'enregistrer le contrôle" />
      {error !== null && (
        <SheetBody>
          <Notice tone="red" live title="Contrôle non enregistré">
            {errorCode(error) === 'KYC_INCOMPLETE' ? Object.values(errors).join(' ') : errorMessage(error)}
          </Notice>
        </SheetBody>
      )}
      <CustodyActions text="Votre nom, votre agence et l'heure sont enregistrés avec le contrôle.">
        <Button
          variant="gold"
          icon="shield"
          disabled={controls.some((c) => c.state !== 'ok')}
          busy={update.isPending || record.isPending}
          onClick={confirm}
        >
          Enregistrer le contrôle
        </Button>
      </CustodyActions>
    </Sheet>
  )
}
