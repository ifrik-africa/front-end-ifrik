// Justificatifs de dépôt d'un transfert (ouverture du fichier avec le jeton)
import { openFile } from '../../../api/files'
import type { DepositProof } from '../../../api/types'
import { DocList } from '../../../components/documents/DocList'
import { Empty } from '../../../components/feedback/Empty'
import { Icon } from '../../../components/brand/Icon'
import { MiniStamp } from '../../../components/status/Stamp'
import { formatDateTime, formatLocalDate, formatSize } from '../../../utils/format'
import { PROOF_STATUS } from '../../../utils/labels'

export function ProofList({ proofs }: { proofs: DepositProof[] }) {
  if (proofs.length === 0) {
    return (
      <Empty title="Aucun justificatif" icon="file">
        Le client n'a pas encore envoyé de justificatif.
      </Empty>
    )
  }
  return (
    <DocList
      items={[...proofs].reverse().map((p) => ({
        key: p.id,
        name: p.originalName,
        meta: [
          `Envoyé le ${formatDateTime(p.submittedAt)}`,
          p.depositDate && `dépôt du ${formatLocalDate(p.depositDate)}`,
          p.collectionPointLabel,
          p.declaredReference && `réf. ${p.declaredReference}`,
          formatSize(p.sizeBytes),
        ]
          .filter(Boolean)
          .join(' · '),
        reason: p.refusalReason,
        replaced: p.status === 'REFUSED',
        aside: (
          <span className="docs__aside">
            {p.status !== 'SUBMITTED' && (
              <MiniStamp tone={p.status === 'ACCEPTED' ? 'green' : 'red'}>{PROOF_STATUS[p.status]}</MiniStamp>
            )}
            <button type="button" className="copy" onClick={() => openFile(p.fileId)}>
              <Icon name="eye" />
              Ouvrir
            </button>
          </span>
        ),
      }))}
    />
  )
}
