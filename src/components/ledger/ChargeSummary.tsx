// Détail d'un envoi, d'un paiement ou d'un retrait : montant, frais, taxe, total
import { formatXaf } from '../../utils/format'
import '../transfer/AmountSummary.css'

interface ChargeSummaryProps {
  amountXaf: number
  feeXaf: number
  taxXaf: number
  totalXaf: number
  amountLabel?: string
  totalLabel?: string
}

export function ChargeSummary({
  amountXaf,
  feeXaf,
  taxXaf,
  totalXaf,
  amountLabel = 'Montant',
  totalLabel = 'Total débité',
}: ChargeSummaryProps) {
  return (
    <dl className="sum sum--compact">
      <div>
        <dt>{amountLabel}</dt>
        <dd>{formatXaf(amountXaf)}</dd>
      </div>
      <div>
        <dt>Frais</dt>
        <dd>{formatXaf(feeXaf)}</dd>
      </div>
      <div>
        <dt>Taxe</dt>
        <dd>{formatXaf(taxXaf)}</dd>
      </div>
      <div className="sum__total">
        <dt>{totalLabel}</dt>
        <dd>{formatXaf(totalXaf)}</dd>
      </div>
    </dl>
  )
}
