// Texte, pictogramme et lien d'une notification selon son type, ses paramètres et l'espace de l'utilisateur
import type { Notification, Role } from '../../api/types'
import type { IconName } from '../../components/brand/icons'
import { formatXaf } from '../../utils/format'

export interface NotificationText {
  title: string
  text?: string
  icon: IconName
  to?: string
}

/** espace du réseau : guichet de l'agent ou espace du super partenaire */
function agencyBase(role?: Role): string {
  return role === 'SUPER_PARTNER' ? '/partenaire' : '/guichet'
}

export function notificationText(n: Notification, role?: Role): NotificationText {
  const p = n.params
  const ref = typeof p.reference === 'string' ? p.reference : ''
  const reason = typeof p.reason === 'string' && p.reason ? `Motif : ${p.reason}` : undefined
  const transfer = typeof p.transferId === 'string' ? `/transferts/${p.transferId}` : '/transferts'
  const refund = p.refundRequired === true ? ' Remboursement à prévoir (simulé).' : ''
  const amount = typeof p.amountXaf === 'number' ? formatXaf(p.amountXaf) : ''
  const who = typeof p.counterparty === 'string' && p.counterparty ? p.counterparty : ''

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
        text: amount ? `Votre dépôt de ${amount} a été vérifié.` : 'Votre dépôt a été vérifié.',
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

    // réseau : super partenaires et agents
    case 'UV_REQUEST_APPROVED':
      return { title: "Demande d'UV acceptée", text: amount && `${amount} ajoutés à votre solde UV.`, icon: 'check', to: `${agencyBase(role)}/uv` }
    case 'UV_REQUEST_REJECTED':
      return { title: "Demande d'UV refusée", text: reason, icon: 'x', to: `${agencyBase(role)}/uv` }
    case 'UV_RECEIVED':
      return { title: 'UV reçus', text: amount && `${amount} ajoutés à votre solde UV.`, icon: 'cash', to: `${agencyBase(role)}/uv` }
    case 'UV_BALANCE_LOW':
      return {
        title: `Solde UV bas${typeof p.agencyCode === 'string' ? ` · ${p.agencyCode}` : ''}`,
        text: typeof p.balanceXaf === 'number' ? `Solde actuel : ${formatXaf(p.balanceXaf)}.` : undefined,
        icon: 'alert',
        to: role === 'SUPER_PARTNER' ? '/partenaire/agents' : '/guichet/uv',
      }

    // portefeuille
    case 'WALLET_DEPOSIT_RECEIVED':
      return { title: 'Dépôt reçu', text: amount && `${amount} déposés${who ? ` chez ${who}` : ''}.`, icon: 'wallet', to: '/portefeuille' }
    case 'WALLET_MONEY_RECEIVED':
      return { title: 'Argent reçu', text: amount && `${amount} reçus${who ? ` de ${who}` : ''}.`, icon: 'wallet', to: '/portefeuille' }
    case 'WALLET_PAYMENT_RECEIVED':
      return { title: 'Paiement reçu', text: amount && `${who || 'Un client'} vous a payé ${amount}.`, icon: 'cash', to: '/portefeuille' }
    case 'WALLET_WITHDRAWAL_TO_CONFIRM':
      return {
        title: 'Retrait à confirmer',
        text: `${who || 'Un agent'} vous propose un retrait de ${amount}. Confirmez avec votre code PIN.`,
        icon: 'lock',
        to: '/portefeuille',
      }
    case 'WALLET_WITHDRAWAL_CONFIRMED':
      return {
        title: 'Retrait confirmé',
        text: `${who || 'Le client'} a confirmé le retrait de ${amount} : remettez les espèces.`,
        icon: 'check',
        to: '/guichet/portefeuilles',
      }
    case 'WALLET_WITHDRAWAL_REFUSED':
      return { title: 'Retrait refusé', text: `${who || 'Le client'} a refusé le retrait de ${amount}.`, icon: 'x', to: '/guichet/portefeuilles' }
    case 'WALLET_PIN_BLOCKED':
      return { title: 'Code PIN bloqué', text: 'Trop de codes faux : contactez IFRIK pour le réinitialiser.', icon: 'lock', to: '/portefeuille' }
    case 'WALLET_PIN_RESET':
      return { title: 'Code PIN réinitialisé', text: 'Choisissez un nouveau code pour utiliser votre portefeuille.', icon: 'refresh', to: '/portefeuille' }
    default:
      return { title: 'Notification', icon: 'bell' }
  }
}
