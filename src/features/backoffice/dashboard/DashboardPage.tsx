// Tableau de bord : arrêté des compteurs, files d'attente, répartitions, alertes
import { useDashboard } from '../../../api/dashboard'
import { errorMessage } from '../../../api/errors'
import type { KycStatus, TransferStatus } from '../../../api/types'
import { CounterLine } from '../../../components/data/CounterLine'
import { Notice } from '../../../components/feedback/Notice'
import { PageHead } from '../../../components/navigation/PageHead'
import { Sheet } from '../../../components/overlays/Sheet'
import { SkeletonBlock } from '../../../components/feedback/Skeleton'
import { Spread } from '../../../components/data/Spread'
import { Grid, Page, Side, Column } from '../../../layout/Page'
import { ageInHours, formatLongDate } from '../../../utils/format'
import { KYC_STATUS, TRANSFER_STATUS } from '../../../utils/labels'
import { useNow } from '../../../utils/useNow'
import { DashboardAlerts } from './DashboardAlerts'
import { DepositQueue } from './DepositQueue'
import { KycQueue } from './KycQueue'

const TRANSFER_ORDER: TransferStatus[] = [
  'PENDING_DEPOSIT',
  'PROOF_SUBMITTED',
  'DEPOSIT_TO_COMPLETE',
  'DEPOSIT_CONFIRMED',
  'PROCESSING',
  'PAID',
  'CANCELLED',
  'REJECTED',
]
const KYC_ORDER: KycStatus[] = ['DRAFT', 'SUBMITTED', 'COMPLEMENT_REQUESTED', 'VALIDATED', 'REJECTED']

export function DashboardPage() {
  const { data, error, isLoading } = useDashboard()
  const now = useNow()

  const t = (s: TransferStatus) => data?.transfersByStatus[s] ?? 0
  const overdueDeposits = data?.depositsToVerify.oldest.filter((d) => ageInHours(d.proofSubmittedAt, now) > 24).length ?? 0

  return (
    <Page>
      <PageHead title="Tableau de bord" meta={formatLongDate(new Date(now))} />

      {error && (
        <Notice tone="red" live title="Tableau de bord indisponible">
          {errorMessage(error)}
        </Notice>
      )}
      {isLoading && (
        <Sheet>
          <SkeletonBlock lines={3} />
        </Sheet>
      )}

      {data && (
        <>
          <CounterLine
            label="Arrêté des compteurs"
            counters={[
              { label: 'En attente de dépôt', value: t('PENDING_DEPOSIT'), unit: 'transferts' },
              {
                label: 'Dépôts à vérifier',
                value: data.depositsToVerify.count,
                unit: 'justificatifs',
                warn: overdueDeposits > 0,
                note: overdueDeposits > 0 ? `${overdueDeposits} en retard (+24 h)` : 'Aucun retard',
              },
              { label: 'Décaissements à autoriser', value: t('DEPOSIT_CONFIRMED'), unit: 'transferts' },
              { label: 'En traitement', value: t('PROCESSING'), unit: 'transferts' },
              {
                label: 'Dossiers KYC à examiner',
                value: data.kycToReview.count,
                unit: 'dossiers',
                warn: data.kycToReview.count > 0 && data.kycToReview.oldest.some((k) => ageInHours(k.submittedAt, now) > 48),
              },
              { label: 'Payés', value: t('PAID'), unit: 'transferts' },
            ]}
          />

          <Grid kind="dash">
            <Column>
              <DepositQueue queue={data.depositsToVerify} now={now} />
              <KycQueue queue={data.kycToReview} now={now} />
            </Column>
            <Side kind="dash">
              <DashboardAlerts dashboard={data} now={now} />
              <Sheet title="Transferts par statut">
                <Spread
                  label="Répartition des transferts par statut"
                  items={TRANSFER_ORDER.map((s) => ({ status: s, label: TRANSFER_STATUS[s], count: t(s) }))}
                />
              </Sheet>
              <Sheet title="Dossiers KYC par statut">
                <Spread
                  label="Répartition des dossiers KYC par statut"
                  items={KYC_ORDER.map((s) => ({ status: s, label: KYC_STATUS[s], count: data.kycByStatus[s] ?? 0 }))}
                />
              </Sheet>
            </Side>
          </Grid>
        </>
      )}
    </Page>
  )
}
