// Saisie du dossier KYC : brouillon enregistrable, soumission avec contrôle de complétude
import { useState } from 'react'
import { errorCode, errorMessage, fieldErrors } from '../../api/errors'
import { useSaveKycDraft, useSubmitKyc } from '../../api/kyc'
import { useCountries } from '../../api/referentials'
import type { KycFile } from '../../api/types'
import { Button } from '../../components/actions/Button'
import { Controls, type Control } from '../../components/transfer/Controls'
import { CustodyActions } from '../../components/transfer/CustodyChain'
import { FormSheet } from '../../components/forms/FormSection'
import { DraftState } from '../../components/feedback/Notice'
import { Sheet } from '../../components/overlays/Sheet'
import { useToast } from '../../components/feedback/useToast'
import { Grid } from '../../layout/Page'
import { formatTime } from '../../utils/format'
import { KycConsents } from './form/KycConsents'
import { KycDocuments } from './form/KycDocuments'
import { KycFields } from './form/KycFields'
import { acceptedKeys, consentKey, filledCount, fromFile, REQUIRED_FIELDS, toDraft, type KycForm } from './form/kycForm'

interface KycEditorProps {
  file: KycFile
  account: { phone?: string; email?: string }
}

export function KycEditor({ file, account }: KycEditorProps) {
  // valeurs initialisées une seule fois : un envoi de pièce ne doit pas effacer la saisie
  const [form, setForm] = useState<KycForm>(() => fromFile(file, account))
  const [checked, setChecked] = useState<Set<string>>(() => new Set())
  const [error, setError] = useState<unknown>(null)
  const [savedAt, setSavedAt] = useState<string | null>(null)
  const { data: countries = [] } = useCountries()
  const save = useSaveKycDraft()
  const submit = useSubmitKyc()
  const toast = useToast()

  const accepted = acceptedKeys(file)
  const errors = fieldErrors(error)
  // pièce expirée : les photos de l'ancienne carte ne comptent plus
  const documents = file.expired ? [] : file.documents
  const docs = (side: 'FRONT' | 'BACK') => documents.some((d) => d.side === side && !d.replacedAt)
  const consentsOk = file.requiredConsents.every((c) => accepted.has(consentKey(c)) || checked.has(consentKey(c)))
  const filled = filledCount(form)

  function set(key: keyof KycForm, value: string) {
    setForm((f) => ({ ...f, [key]: value }))
    setSavedAt(null)
  }

  function toggle(key: string, on: boolean) {
    setChecked((s) => {
      const next = new Set(s)
      if (on) next.add(key)
      else next.delete(key)
      return next
    })
  }

  function draft() {
    const consents = file.requiredConsents.filter((c) => checked.has(consentKey(c)) && !accepted.has(consentKey(c)))
    return toDraft(form, consents, file.version)
  }

  async function onSave() {
    setError(null)
    try {
      const saved = await save.mutateAsync(draft())
      setChecked(new Set())
      setSavedAt(saved.updatedAt)
    } catch (err) {
      setError(err)
    }
  }

  async function onSubmit() {
    setError(null)
    try {
      const saved = await save.mutateAsync(draft())
      setChecked(new Set())
      await submit.mutateAsync(saved.version ?? 0)
      toast.show("Dossier envoyé. IFRIK va vérifier votre identité.", 'ok')
    } catch (err) {
      setError(err)
    }
  }

  const controls: Control[] = [
    {
      key: 'fields',
      label: `Informations : ${filled} / ${REQUIRED_FIELDS.length}`,
      state: filled === REQUIRED_FIELDS.length ? 'ok' : 'pending',
    },
    { key: 'front', label: docs('FRONT') ? 'Recto de la carte ajouté' : 'Recto de la carte à ajouter', state: docs('FRONT') ? 'ok' : 'pending' },
    { key: 'back', label: docs('BACK') ? 'Verso de la carte ajouté' : 'Verso de la carte à ajouter', state: docs('BACK') ? 'ok' : 'pending' },
    { key: 'consents', label: consentsOk ? 'Consentements acceptés' : 'Consentements à accepter', state: consentsOk ? 'ok' : 'pending' },
  ]
  const ready = controls.every((c) => c.state === 'ok')

  let message: string | undefined
  if (error) {
    const code = errorCode(error)
    if (code === 'KYC_INCOMPLETE') message = 'Dossier incomplet : complétez les éléments signalés.'
    else if (code === 'VERSION_CONFLICT') message = 'Le dossier a changé entre-temps. Rechargez la page.'
    else if (Object.keys(errors).length > 0) message = 'Vérifiez les champs signalés.'
    else message = errorMessage(error)
  }

  return (
    <Grid kind="new">
      <Sheet
        title="Mon dossier"
        hint="Vous pouvez enregistrer et reprendre plus tard"
      >
        <FormSheet>
          <KycFields form={form} set={set} countries={countries.filter((c) => c.active)} errors={errors} />
          <KycDocuments documents={documents} errors={errors} />
          <KycConsents
            required={file.requiredConsents}
            accepted={accepted}
            checked={checked}
            onToggle={toggle}
            errors={errors}
          />
        </FormSheet>
        <CustodyActions>
          <Button variant="ghost" busy={save.isPending && !submit.isPending} onClick={onSave}>
            Enregistrer le brouillon
          </Button>
          {savedAt && <DraftState>Brouillon enregistré à {formatTime(savedAt)}</DraftState>}
        </CustodyActions>
      </Sheet>

      <Sheet as="aside" title="Avant d'envoyer" className="summary">
        <Controls items={controls} label="Complétude du dossier" />
        <Button variant="gold" size="block" icon="shield" disabled={!ready} busy={submit.isPending} onClick={onSubmit}>
          Soumettre mon dossier
        </Button>
        {message && (
          <p className="summary__err" role="alert">
            {message}
          </p>
        )}
      </Sheet>
    </Grid>
  )
}
