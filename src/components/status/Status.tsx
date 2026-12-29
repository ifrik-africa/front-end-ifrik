// Statut d'un transfert, d'un dossier KYC, d'un justificatif, d'une agence, d'un portefeuille… (ton selon data-status)
import {
  AGENCY_STATUS,
  KYC_STATUS,
  PIN_STATUS,
  PROOF_STATUS,
  REQUEST_STATUS,
  REQUEST_STATUS_SHORT,
  TRANSFER_STATUS,
  UV_REQUEST_STATUS,
  WALLET_STATUS,
  WITHDRAWAL_STATUS,
} from '../../utils/labels'
import './Status.css'

const LABELS = {
  transfer: TRANSFER_STATUS,
  request: REQUEST_STATUS,
  requestShort: REQUEST_STATUS_SHORT,
  // un dossier validé dont la pièce a expiré est à refaire
  kyc: { ...KYC_STATUS, EXPIRED: 'Pièce expirée' },
  proof: PROOF_STATUS,
  agency: AGENCY_STATUS,
  uvRequest: UV_REQUEST_STATUS,
  wallet: WALLET_STATUS,
  pin: PIN_STATUS,
  withdrawal: WITHDRAWAL_STATUS,
}

type Kind = keyof typeof LABELS

function statusLabel(kind: Kind, status: string): string {
  return (LABELS[kind] as Record<string, string>)[status] ?? status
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
