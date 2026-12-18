// Statut d'un transfert, d'un dossier KYC ou d'un justificatif (ton selon data-status)
import type { DepositProofStatus, KycState, TransferStatus } from '../../api/types'
import { KYC_STATUS, PROOF_STATUS, TRANSFER_STATUS } from '../../utils/labels'
import './Status.css'

type Kind = 'transfer' | 'kyc' | 'proof'

function statusLabel(kind: Kind, status: string): string {
  if (kind === 'transfer') return TRANSFER_STATUS[status as TransferStatus] ?? status
  if (kind === 'kyc') return KYC_STATUS[status as KycState] ?? status
  return PROOF_STATUS[status as DepositProofStatus] ?? status
}

/** puce pour les tableaux et listes */
export function StatusChip({ status, kind = 'transfer' }: { status: string; kind?: Kind }) {
  return (
    <span className="chip" data-status={status}>
      {statusLabel(kind, status)}
    </span>
  )
}

/** pastille pour l'en-tête d'un détail */
export function StatusPill({ status, kind = 'transfer' }: { status: string; kind?: Kind }) {
  return (
    <span className="status" data-status={status}>
      {statusLabel(kind, status)}
    </span>
  )
}
