// CNI recto / verso : aperçu des images (lues avec le jeton), PDF ouvert à part
import { openFile, useFileUrl } from '../../api/files'
import type { KycDocument } from '../../api/types'
import { Skeleton } from '../feedback/Skeleton'
import './IdDocs.css'

const SIDE = { FRONT: 'Recto', BACK: 'Verso' } as const

function IdDoc({ doc }: { doc: KycDocument }) {
  const isImage = doc.contentType.startsWith('image/')
  const { url, isLoading } = useFileUrl(isImage ? doc.fileId : null)
  return (
    <figure className={doc.replacedAt ? 'id-doc is-replaced' : 'id-doc'}>
      {isImage ? (
        isLoading || !url ? (
          <Skeleton height={140} />
        ) : (
          <a href={url} target="_blank" rel="noopener">
            <img className="id-doc__img" src={url} alt={`CNI ${SIDE[doc.side].toLowerCase()}`} />
          </a>
        )
      ) : (
        <button type="button" className="id-doc__img" onClick={() => openFile(doc.fileId)}>
          PDF · ouvrir
        </button>
      )}
      <figcaption>
        {SIDE[doc.side]}
        <span>{doc.replacedAt ? 'Remplacé' : doc.originalName}</span>
      </figcaption>
    </figure>
  )
}

export function IdDocs({ documents }: { documents: KycDocument[] }) {
  const current = documents.filter((d) => !d.replacedAt).sort((a) => (a.side === 'FRONT' ? -1 : 1))
  return (
    <div className="id-docs">
      {current.map((d) => (
        <IdDoc key={d.id} doc={d} />
      ))}
    </div>
  )
}
