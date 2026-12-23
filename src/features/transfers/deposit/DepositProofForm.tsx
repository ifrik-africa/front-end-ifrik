// Envoi du justificatif de dépôt (photo ou PDF du reçu), une seule fois grâce à la clé d'idempotence
import { useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { errorCode, errorMessage, fieldErrors } from '../../../api/errors'
import { keys } from '../../../api/keys'
import { useSubmitDepositProof } from '../../../api/transfers'
import type { CollectionPoint, TransferView } from '../../../api/types'
import { Button } from '../../../components/actions/Button'
import { Field, FieldError } from '../../../components/forms/Field'
import { Select } from '../../../components/forms/inputs'
import { FormSection } from '../../../components/forms/FormSection'
import { Notice } from '../../../components/feedback/Notice'
import { useToast } from '../../../components/feedback/useToast'
import { FileDrop, FileItem } from '../../../components/forms/Upload'
import { todayIso } from '../../../utils/format'
import { newIdempotencyKey } from '../../../utils/idempotency'

const KNOWN = ['file', 'depositDate', 'declaredReference', 'collectionPointId']
const MAX_BYTES = 5 * 1024 * 1024

interface Props {
  transfer: TransferView
  points: CollectionPoint[]
  /** numéro de la section dans le formulaire de dépôt */
  n?: number
}

export function DepositProofForm({ transfer, points, n = 2 }: Props) {
  const available = points.filter((p) => p.availability === 'AVAILABLE')
  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState<string>()
  const [pointId, setPointId] = useState(available.length === 1 ? available[0].id : '')
  const [date, setDate] = useState(() => todayIso())
  const [reference, setReference] = useState('')
  const [idempotencyKey, setIdempotencyKey] = useState(newIdempotencyKey)
  const mutation = useSubmitDepositProof(transfer.id)
  const toast = useToast()
  const qc = useQueryClient()

  const errors = fieldErrors(mutation.error)
  const code = errorCode(mutation.error)
  if (code === 'FILE_TOO_LARGE') errors.file ??= 'Fichier trop lourd.'
  if (code === 'UNSUPPORTED_FILE_TYPE') errors.file ??= 'Formats acceptés : JPEG, PNG ou PDF.'
  const globalError = mutation.error && !Object.keys(errors).some((k) => KNOWN.includes(k))

  function pick(f: File) {
    setFileError(f.size > MAX_BYTES ? 'Fichier trop lourd (5 Mo au plus).' : undefined)
    setFile(f)
    mutation.reset()
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!file) {
      setFileError('Ajoutez la photo ou le PDF de votre reçu de dépôt.')
      return
    }
    if (fileError) return
    mutation.mutate(
      {
        file,
        version: transfer.version,
        depositDate: date,
        declaredReference: reference.trim() || undefined,
        collectionPointId: pointId || undefined,
        idempotencyKey,
      },
      {
        onSuccess: () => {
          toast.show('Justificatif envoyé. IFRIK va vérifier votre dépôt.', 'ok')
          setFile(null)
          setIdempotencyKey(newIdempotencyKey())
        },
        onError: (err) => {
          if (errorCode(err) === 'VERSION_CONFLICT') {
            toast.show('Le transfert a changé entre-temps. Les données sont rechargées.', 'error')
            setIdempotencyKey(newIdempotencyKey())
            qc.invalidateQueries({ queryKey: keys.myTransfer(transfer.id) })
          }
        },
      },
    )
  }

  return (
    <form onSubmit={submit} noValidate>
      <FormSection n={n} title="Envoyer le justificatif" last>
      {globalError && (
        <Notice tone="red" live title="Envoi impossible">
          {errorMessage(mutation.error)}
        </Notice>
      )}

      <div className="field">
        <span className="field__label">Reçu de dépôt</span>
        {file ? (
          <FileItem
            name={file.name}
            size={file.size}
            meta="prêt à envoyer"
            actions={
              <button type="button" className="copy" onClick={() => setFile(null)} disabled={mutation.isPending}>
                Changer
              </button>
            }
          />
        ) : (
          <FileDrop label="Ajouter la photo du reçu" invalid={Boolean(fileError ?? errors.file)} onFile={pick} />
        )}
        {(fileError ?? errors.file) && <FieldError>{fileError ?? errors.file}</FieldError>}
      </div>

      <div className="row2">
        <Field label="Date du dépôt" error={errors.depositDate}>
          {(c) => (
            <input
              {...c}
              type="date"
              max={todayIso()}
              min={transfer.createdAt.slice(0, 10)}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          )}
        </Field>
        <Field label="Point de dépôt" optional error={errors.collectionPointId}>
          {(c) => (
            <Select {...c} value={pointId} onChange={(e) => setPointId(e.target.value)}>
              <option value="">Non précisé</option>
              {available.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>
      <Field
        label="Référence de l'opération"
        optional
        help="Numéro inscrit sur votre reçu, s'il y en a un."
        error={errors.declaredReference}
      >
        {(c) => <input {...c} value={reference} maxLength={64} onChange={(e) => setReference(e.target.value)} />}
      </Field>

      <Button type="submit" variant="gold" size="block" icon="upload" busy={mutation.isPending}>
        Envoyer le justificatif
      </Button>
      </FormSection>
    </form>
  )
}
