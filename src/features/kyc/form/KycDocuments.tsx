// Recto et verso de la CNI : envoi immédiat à la sélection, remplacement, retrait
import { errorMessage } from '../../../api/errors'
import { useFileUrl } from '../../../api/files'
import { useRemoveKycDocument, useUploadKycDocument } from '../../../api/kyc'
import type { KycDocument, KycSide } from '../../../api/types'
import { FieldError } from '../../../components/forms/Field'
import { FormSection } from '../../../components/forms/FormSection'
import { FileDrop, FileItem } from '../../../components/forms/Upload'
import { formatDateTime } from '../../../utils/format'

const SIDE_LABEL: Record<KycSide, string> = { FRONT: 'Recto', BACK: 'Verso' }

function CurrentDoc({ doc, onRemove, busy }: { doc: KycDocument; onRemove: () => void; busy: boolean }) {
  const { url } = useFileUrl(doc.contentType.startsWith('image/') ? doc.fileId : null)
  return (
    <FileItem
      name={doc.originalName}
      size={doc.sizeBytes}
      meta={`envoyé le ${formatDateTime(doc.uploadedAt)}`}
      thumbUrl={url}
      actions={
        <button type="button" className="copy" onClick={onRemove} disabled={busy}>
          Retirer
        </button>
      }
    />
  )
}

function SideSlot({ side, doc, error }: { side: KycSide; doc: KycDocument | undefined; error?: string }) {
  const upload = useUploadKycDocument()
  const remove = useRemoveKycDocument()
  const failure = upload.error ?? remove.error
  const message = error ?? (failure ? errorMessage(failure) : undefined)

  return (
    <div className={message ? 'field is-invalid' : 'field'}>
      <span className="field__label">{SIDE_LABEL[side]}</span>
      {upload.isPending ? (
        <FileItem name={upload.variables?.file.name ?? 'Envoi…'} meta="envoi en cours" progress={60} />
      ) : doc ? (
        <CurrentDoc doc={doc} busy={remove.isPending} onRemove={() => remove.mutate(doc.id)} />
      ) : (
        <FileDrop
          label={`Ajouter le ${SIDE_LABEL[side].toLowerCase()}`}
          invalid={Boolean(message)}
          onFile={(file) => {
            remove.reset()
            upload.mutate({ side, file })
          }}
        />
      )}
      {message && <FieldError>{message}</FieldError>}
    </div>
  )
}

export function KycDocuments({ documents, errors }: { documents: KycDocument[]; errors: Record<string, string> }) {
  const current = (side: KycSide) => documents.find((d) => d.side === side && !d.replacedAt)
  return (
    <FormSection n={4} title="Photo de la carte">
      <p className="field__help">Photo nette, les quatre coins visibles. JPEG, PNG ou PDF.</p>
      <div className="row2">
        <SideSlot side="FRONT" doc={current('FRONT')} error={errors['documents.FRONT']} />
        <SideSlot side="BACK" doc={current('BACK')} error={errors['documents.BACK']} />
      </div>
    </FormSection>
  )
}
