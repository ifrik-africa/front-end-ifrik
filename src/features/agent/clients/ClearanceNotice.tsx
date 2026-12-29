// Situation de l'identité du client : ce qui manque avant sa première demande, ou qui l'a validée et quand
import type { ReactNode } from 'react'
import type { ClientCard } from '../../../api/types'
import { Notice } from '../../../components/feedback/Notice'
import { formatDateTime } from '../../../utils/format'
import { clearanceOf } from './deskClient'

export function ClearanceNotice({ card, actions }: { card: ClientCard; actions?: ReactNode }) {
  const { kyc } = card
  const reason = kyc.statusReason ? `Motif : ${kyc.statusReason}` : undefined

  switch (clearanceOf(kyc)) {
    case 'cleared':
      return (
        <Notice tone="green" title="Identité validée" actions={actions}>
          Décision de {kyc.decidedBy ?? 'IFRIK'}, le {formatDateTime(kyc.decidedAt)}.
        </Notice>
      )
    case 'waiting':
      return (
        <Notice tone="gold" title="En attente d'approbation" actions={actions}>
          Dossier transmis le {formatDateTime(kyc.submittedAt)}. IFRIK ou votre super partenaire habilité décide. La
          demande de transfert sera possible ensuite.
        </Notice>
      )
    case 'complement':
      return (
        <Notice tone="amber" title="Complément demandé" actions={actions}>
          {reason ?? 'Corrigez la fiche, puis consignez un nouveau contrôle.'}
        </Notice>
      )
    case 'rejected':
      return (
        <Notice tone="red" title="Identité refusée" actions={actions}>
          {reason ?? 'Ce client ne peut pas envoyer d’argent.'}
        </Notice>
      )
    case 'expired':
      return (
        <Notice tone="amber" title="Pièce d'identité expirée" actions={actions}>
          Enregistrez la nouvelle carte du client, joignez ses photos et refaites le contrôle.
        </Notice>
      )
    default:
      return (
        <Notice tone="amber" title="Identité à contrôler" actions={actions}>
          Joignez les deux faces de la carte, puis consignez votre contrôle.
        </Notice>
      )
  }
}
