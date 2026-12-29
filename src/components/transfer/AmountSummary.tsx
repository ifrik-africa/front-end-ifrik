// Récapitulatif des montants : montant envoyé, frais, total à déposer
import { formatRate, formatXaf } from '../../utils/format'
import './AmountSummary.css'

interface AmountSummaryProps {
  amountXaf: number
  feeXaf: number
  /** taux des frais, quand l'API le donne */
  feeRateBp?: number
  totalXaf: number
  totalLabel?: string
  indicative?: boolean
  compact?: boolean
}

export function AmountSummary({
  amountXaf,
  feeXaf,
  feeRateBp,
  totalXaf,
  totalLabel = 'Total à déposer',
  indicative,
  compact,
}: AmountSummaryProps) {
  return (
    <>
      <dl className={compact ? 'sum sum--compact' : 'sum'}>
        <div>
          <dt>Montant envoyé</dt>
          <dd>{formatXaf(amountXaf)}</dd>
        </div>
        <div>
          <dt>Frais{feeRateBp !== undefined && ` (${formatRate(feeRateBp)})`}</dt>
          <dd>{formatXaf(feeXaf)}</dd>
        </div>
        <div className="sum__total">
          <dt>{totalLabel}</dt>
          <dd>{formatXaf(totalXaf)}</dd>
        </div>
      </dl>
      {indicative && <p className="sum__hint">Frais indicatifs, confirmés à la validation du dépôt.</p>}
    </>
  )
}
