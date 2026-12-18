// Alertes calculées : retards de vérification, dépôts à compléter, remboursements
import type { Dashboard } from '../../../api/types'
import { AlertList, type AlertItem } from '../../../components/feedback/AlertList'
import { Empty } from '../../../components/feedback/Empty'
import { Sheet } from '../../../components/overlays/Sheet'
import { ageInHours } from '../../../utils/format'

export function DashboardAlerts({ dashboard, now }: { dashboard: Dashboard; now: number }) {
  const items: AlertItem[] = []

  const lateDeposits = dashboard.depositsToVerify.oldest.filter((d) => ageInHours(d.proofSubmittedAt, now) > 24)
  if (lateDeposits.length > 0) {
    items.push({
      key: 'deposits',
      tone: 'red',
      icon: 'clock',
      title: `${lateDeposits.length} justificatif(s) en attente depuis plus de 24 h`,
      text: `Le plus ancien : ${lateDeposits[0].reference}.`,
      to: '/bo/depots',
    })
  }

  const lateKyc = dashboard.kycToReview.oldest.filter((k) => ageInHours(k.submittedAt, now) > 48)
  if (lateKyc.length > 0) {
    items.push({
      key: 'kyc',
      tone: 'amber',
      icon: 'userCheck',
      title: `${lateKyc.length} dossier(s) KYC en attente depuis plus de 48 h`,
      text: 'Les clients concernés ne peuvent pas envoyer d’argent.',
      to: '/bo/kyc',
    })
  }

  const toComplete = dashboard.transfersByStatus.DEPOSIT_TO_COMPLETE ?? 0
  if (toComplete > 0) {
    items.push({
      key: 'complete',
      tone: 'amber',
      icon: 'alert',
      title: `${toComplete} dépôt(s) à compléter par les clients`,
      text: 'Justificatif refusé, en attente d’un nouvel envoi.',
      to: '/bo/transferts?status=DEPOSIT_TO_COMPLETE',
    })
  }

  return (
    <Sheet title="Alertes">
      {items.length === 0 ? <Empty title="Rien à signaler" icon="check" /> : <AlertList items={items} />}
    </Sheet>
  )
}
