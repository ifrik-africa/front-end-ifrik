// Arrêté d'une agence : solde UV (alerte sous le seuil), commissions, seuil d'alerte
import type { Agency } from '../../api/types'
import { CounterLine } from '../../components/data/CounterLine'
import { formatAmount } from '../../utils/format'
import { isLow } from './lowBalance'

export function AgencyCounters({ agency, label = 'Solde de l’agence' }: { agency: Agency; label?: string }) {
  return (
    <CounterLine
      label={label}
      counters={[
        {
          label: 'Solde UV',
          value: formatAmount(agency.uvBalanceXaf),
          unit: 'UV',
          warn: isLow(agency),
          note: isLow(agency) ? 'Sous le seuil d’alerte' : '1 UV = 1 FCFA',
        },
        { label: 'Commissions', value: formatAmount(agency.commissionBalanceXaf), unit: 'FCFA', note: 'À convertir en UV' },
        {
          label: 'Seuil d’alerte',
          value: agency.lowBalanceThresholdXaf > 0 ? formatAmount(agency.lowBalanceThresholdXaf) : 'Aucun',
          unit: agency.lowBalanceThresholdXaf > 0 ? 'UV' : undefined,
        },
      ]}
    />
  )
}
