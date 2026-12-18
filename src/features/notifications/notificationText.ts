// Texte, pictogramme et lien d'une notification selon son type et ses paramètres
import type { Notification } from '../../api/types'
import type { IconName } from '../../components/brand/icons'
import { formatXaf } from '../../utils/format'

export interface NotificationText {
  title: string
  text?: string
  icon: IconName
  to?: string
}

export function notificationText(n: Notification): NotificationText {
  const p = n.params
  const ref = typeof p.reference === 'string' ? p.reference : ''
  const reason = typeof p.reason === 'string' && p.reason ? `Motif : ${p.reason}` : undefined
  const transfer = typeof p.transferId === 'string' ? `/transferts/${p.transferId}` : '/transferts'
  const refund = p.refundRequired === true ? ' Remboursement à prévoir (simulé).' : ''

  switch (n.type) {
    case 'KYC_VALIDATED':
      return { title: 'Identité vérifiée', text: "Vous pouvez maintenant envoyer de l'argent.", icon: 'shield', to: '/envoyer' }
    case 'KYC_COMPLEMENT_REQUESTED':
      return { title: 'Complément demandé pour votre identité', text: reason, icon: 'alert', to: '/kyc' }
    case 'KYC_REJECTED':
      return { title: "Dossier d'identité rejeté", text: reason, icon: 'x', to: '/kyc' }
    case 'DEPOSIT_PROOF_REFUSED':
      return { title: `Justificatif refusé · ${ref}`, text: reason, icon: 'alert', to: transfer }
    case 'DEPOSIT_CONFIRMED':
      return {
        title: `Dépôt confirmé · ${ref}`,
        text: typeof p.amountXaf === 'number' ? `Votre dépôt de ${formatXaf(p.amountXaf)} a été vérifié.` : 'Votre dépôt a été vérifié.',
        icon: 'check',
        to: transfer,
      }
    case 'TRANSFER_PROCESSING':
      return { title: `Paiement en cours · ${ref}`, text: 'Les fonds sont envoyés au bénéficiaire.', icon: 'clock', to: transfer }
    case 'TRANSFER_PAID':
      return { title: `Transfert payé · ${ref}`, text: 'Le bénéficiaire a reçu les fonds.', icon: 'check', to: transfer }
    case 'TRANSFER_CANCELLED':
      return { title: `Transfert annulé · ${ref}`, text: (reason ?? '') + refund || undefined, icon: 'x', to: transfer }
    case 'TRANSFER_REJECTED':
      return { title: `Transfert rejeté · ${ref}`, text: (reason ?? '') + refund || undefined, icon: 'x', to: transfer }
    default:
      return { title: 'Notification', icon: 'bell' }
  }
}
