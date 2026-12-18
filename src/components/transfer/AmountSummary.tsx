// Récapitulatif des montants : montant envoyé, frais, total à déposer
import { formatRate, formatXaf } from '../../utils/format'
import './AmountSummary.css'

interface AmountSummaryProps {
  amountXaf: number
  feeXaf: number
  feeRateBp: number
  totalXaf: number
  indicative?: boolean
  compact?: boolean
}

export function AmountSummary({ amountXaf, feeXaf, feeRateBp, totalXaf, indicative, compact }: AmountSummaryProps) {
  return (
    <>
      <dl className={compact ? 'sum sum--compact' : 'sum'}>
        <div>
          <dt>Montant envoyé</dt>
          <dd>{formatXaf(amountXaf)}</dd>
        </div>
        <div>
          <dt>Frais ({formatRate(feeRateBp)})</dt>
          <dd>{formatXaf(feeXaf)}</dd>
        </div>
        <div className="sum__total">
          <dt>Total à déposer</dt>
          <dd>{formatXaf(totalXaf)}</dd>
        </div>
      </dl>
      {indicative && <p className="sum__hint">Frais indicatifs, confirmés à la validation du dépôt.</p>}
    </>
  )
}
