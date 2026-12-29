// Rappel de l'état de l'identité : l'envoi n'est possible qu'une fois validée
import type { KycState } from '../../api/types'
import { ButtonLink } from '../../components/actions/Button'
import { Notice } from '../../components/feedback/Notice'

export function KycBanner({ status }: { status: KycState | 'EXPIRED' | undefined }) {
  switch (status) {
    case 'NOT_SUBMITTED':
    case 'DRAFT':
      return (
        <Notice
          tone="gold"
          title="Vérifiez votre identité pour envoyer de l'argent"
          actions={
            <ButtonLink to="/kyc" variant="primary" size="sm">
              {status === 'DRAFT' ? 'Reprendre' : 'Commencer'}
            </ButtonLink>
          }
        >
          Quelques informations et une photo de votre carte d'identité, recto et verso.
        </Notice>
      )
    case 'SUBMITTED':
      return (
        <Notice tone="gold" title="Identité en cours de vérification">
          Vous serez notifié dès que IFRIK aura examiné votre dossier.
        </Notice>
      )
    case 'COMPLEMENT_REQUESTED':
      return (
        <Notice
          tone="amber"
          title="Votre dossier d'identité doit être complété"
          actions={
            <ButtonLink to="/kyc" variant="primary" size="sm">
              Compléter
            </ButtonLink>
          }
        >
          Consultez le motif indiqué par IFRIK et corrigez votre dossier.
        </Notice>
      )
    case 'EXPIRED':
      return (
        <Notice
          tone="amber"
          title="Votre pièce d'identité a expiré"
          actions={
            <ButtonLink to="/kyc" variant="primary" size="sm">
              Mettre à jour
            </ButtonLink>
          }
        >
          Enregistrez votre nouvelle carte pour continuer à envoyer de l'argent.
        </Notice>
      )
    case 'REJECTED':
      return (
        <Notice tone="red" title="Dossier d'identité rejeté">
          Consultez le motif dans votre espace Identité.
        </Notice>
      )
    default:
      return null
  }
}
