// Mon identité : saisie du dossier tant qu'il est modifiable, sinon lecture seule
import { errorMessage } from '../../api/errors'
import { useMyKyc } from '../../api/kyc'
import { useMe } from '../../api/me'
import { Notice } from '../../components/feedback/Notice'
import { PageHead } from '../../components/navigation/PageHead'
import { Sheet } from '../../components/overlays/Sheet'
import { SkeletonBlock } from '../../components/feedback/Skeleton'
import { StatusPill } from '../../components/status/Status'
import { Page } from '../../layout/Page'
import { formatDateTime } from '../../utils/format'
import { KycEditor } from './KycEditor'
import { KycReview } from './KycReview'

export function KycPage() {
  const { data: file, error, isLoading } = useMyKyc()
  const { data: me } = useMe()

  return (
    <Page>
      <PageHead
        title="Mon identité"
        meta={
          file?.submittedAt
            ? `Dossier soumis le ${formatDateTime(file.submittedAt)}`
            : "Obligatoire avant votre premier envoi d'argent."
        }
        actions={file && <StatusPill kind="kyc" status={file.expired ? 'EXPIRED' : file.status} />}
      />

      {isLoading && (
        <Sheet>
          <SkeletonBlock lines={8} />
        </Sheet>
      )}
      {error && (
        <Notice tone="red" live title="Dossier indisponible">
          {errorMessage(error)}
        </Notice>
      )}

      {file?.status === 'SUBMITTED' && (
        <Notice tone="gold" title="Dossier en cours de vérification">
          Vous serez notifié dès que IFRIK aura examiné votre dossier.
        </Notice>
      )}
      {file?.expired && (
        <Notice tone="amber" title="Votre pièce d'identité a expiré">
          Renseignez votre nouvelle carte, ajoutez ses deux photos, puis soumettez de nouveau votre dossier.
        </Notice>
      )}
      {file?.status === 'VALIDATED' && !file.expired && (
        <Notice tone="green" title="Identité vérifiée">
          Vous pouvez envoyer de l'argent.
        </Notice>
      )}
      {file?.statusReason && (file.status === 'COMPLEMENT_REQUESTED' || file.status === 'REJECTED') && (
        <Notice tone={file.status === 'REJECTED' ? 'red' : 'amber'} title="Motif indiqué par IFRIK">
          {file.statusReason}
        </Notice>
      )}

      {file && me && (file.editable ? <KycEditor file={file} account={{ phone: me.phone, email: me.email }} /> : <KycReview file={file} />)}
    </Page>
  )
}
