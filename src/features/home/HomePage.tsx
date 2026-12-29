// Accueil du client : état de son identité, transferts récents, accès à l'envoi
import { errorMessage } from '../../api/errors'
import { useIdentityState } from '../../api/kyc'
import { useMe } from '../../api/me'
import { useMyTransfers } from '../../api/transfers'
import { ButtonLink } from '../../components/actions/Button'
import { Empty } from '../../components/feedback/Empty'
import { Notice } from '../../components/feedback/Notice'
import { PageHead } from '../../components/navigation/PageHead'
import { Sheet } from '../../components/overlays/Sheet'
import { SkeletonBlock } from '../../components/feedback/Skeleton'
import { Page } from '../../layout/Page'
import { TransferList } from '../transfers/list/TransferList'
import { KycBanner } from './KycBanner'

export function HomePage() {
  const { data: me } = useMe()
  const identity = useIdentityState()
  const recent = useMyTransfers({ page: 0, size: 5, sort: ['createdAt,desc'] })
  const firstName = me?.displayName.split(' ')[0]

  return (
    <Page narrow>
      <PageHead
        title={firstName ? `Bonjour ${firstName}` : 'Bonjour'}
        meta="Envoyez de l'argent entre le Tchad et le Cameroun."
        actions={
          identity === 'VALIDATED' && (
            <ButtonLink to="/envoyer" variant="gold" icon="plus">
              Envoyer de l'argent
            </ButtonLink>
          )
        }
      />

      <KycBanner status={identity} />

      <Sheet
        title="Transferts récents"
        aside={
          <ButtonLink to="/transferts" variant="ghost" size="sm">
            Tout voir
          </ButtonLink>
        }
      >
        {recent.error && (
          <div className="sheet__body">
            <Notice tone="red" live title="Transferts indisponibles">
              {errorMessage(recent.error)}
            </Notice>
          </div>
        )}
        {recent.isLoading && <SkeletonBlock lines={3} />}
        {recent.data && recent.data.items.length === 0 && (
          <Empty title="Aucun transfert pour l'instant" icon="transfer">
            Vos envois apparaîtront ici, avec leur avancement.
          </Empty>
        )}
        {recent.data && recent.data.items.length > 0 && <TransferList items={recent.data.items} />}
      </Sheet>
    </Page>
  )
}
