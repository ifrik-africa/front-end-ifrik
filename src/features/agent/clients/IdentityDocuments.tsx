// Recto et verso de la carte, joints par l'agent ; seule la photo qui vient d'être prise reste visible ici
import { useEffect, useState } from 'react'
import { useAttachDocument } from '../../../api/deskClients'
import { errorMessage } from '../../../api/errors'
import type { ClientCard, KycSide } from '../../../api/types'
import '../../../components/documents/IdDocs.css'
import { FieldError } from '../../../components/forms/Field'
import { FormSection } from '../../../components/forms/FormSection'
import { FileDrop, FileItem } from '../../../components/forms/Upload'
import { formatDateTime } from '../../../utils/format'

const SIDE_LABEL: Record<KycSide, string> = { FRONT: 'Recto', BACK: 'Verso' }

function SideSlot({ card, side, error }: { card: ClientCard; side: KycSide; error?: string }) {
  const attach = useAttachDocument(card.id)
  const [preview, setPreview] = useState<string | null>(null)
  const [replacing, setReplacing] = useState(false)
  const doc = card.kyc.documents.find((d) => d.side === side)
  const label = SIDE_LABEL[side]
  const message = attach.error ? errorMessage(attach.error) : doc ? undefined : error

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview)
    },
    [preview],
  )

  function send(file: File) {
    attach.mutate(
      { side, file },
      {
        onSuccess: () => {
          setPreview(file.type.startsWith('image/') ? URL.createObjectURL(file) : null)
          setReplacing(false)
        },
      },
    )
  }

  const replace = (
    <button type="button" className="copy" onClick={() => setReplacing(true)}>
      Remplacer
    </button>
  )

  return (
    <div className={message ? 'field is-invalid' : 'field'}>
      <span className="field__label">{label}</span>
      {attach.isPending ? (
        <FileItem name={label} meta="envoi en cours" progress={60} />
      ) : !doc || replacing ? (
        <FileDrop
          label={`Ajouter le ${label.toLowerCase()}`}
          help="Photo ou PDF"
          invalid={Boolean(message)}
          onFile={send}
        />
      ) : preview ? (
        <figure className="id-doc">
          <img className="id-doc__img" src={preview} alt={`${label} de la carte`} />
          <figcaption>
            <span>Joint le {formatDateTime(doc.uploadedAt)}</span>
            {replace}
          </figcaption>
        </figure>
      ) : (
        <FileItem name={label} meta={`joint le ${formatDateTime(doc.uploadedAt)}`} actions={replace} />
      )}
      {message && <FieldError>{message}</FieldError>}
    </div>
  )
}

export function IdentityDocuments({ card, errors }: { card: ClientCard; errors: Record<string, string> }) {
  return (
    <FormSection n={1} title="Photos de la carte">
      <p className="field__help">
        Photo nette, les quatre coins visibles. Une fois jointe, la pièce ne se rouvre plus au guichet : seuls les
        profils autorisés y ont accès.
      </p>
      <div className="row2">
        <SideSlot card={card} side="FRONT" error={errors['documents.FRONT']} />
        <SideSlot card={card} side="BACK" error={errors['documents.BACK']} />
      </div>
    </FormSection>
  )
}
