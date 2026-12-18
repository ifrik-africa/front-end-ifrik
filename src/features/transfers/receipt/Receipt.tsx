// Reçu fictif d'un transfert payé (imprimable)
import type { Receipt as ReceiptData } from '../../../api/types'
import { AmountSummary } from '../../../components/transfer/AmountSummary'
import { LogoWordmark } from '../../../components/brand/Logo'
import { Parties } from '../../../components/transfer/Parties'
import { Stamp } from '../../../components/status/Stamp'
import { countryLabel, PAYOUT_METHOD } from '../../../utils/labels'
import { formatDateTime, formatStamp } from '../../../utils/format'
import './Receipt.css'

export function Receipt({ receipt: r }: { receipt: ReceiptData }) {
  return (
    <article className="receipt" aria-label={`Reçu ${r.reference}`}>
      <header className="receipt__head">
        <div>
          <LogoWordmark className="receipt__logo" />
          <p className="receipt__notice">Reçu de transfert</p>
        </div>
        <div>
          <p className="ref">{r.reference}</p>
          <p className="receipt__notice">
            {countryLabel(r.originCountry)} → {countryLabel(r.destinationCountry)}
          </p>
        </div>
      </header>

      <Parties
        items={[
          { role: 'Expéditeur', name: r.senderName },
          { role: 'Bénéficiaire', name: r.beneficiaryFullName, lines: [r.beneficiaryPhone, PAYOUT_METHOD[r.payoutMethod]] },
          {
            role: 'Dates',
            name: r.paidAt ? `Payé le ${formatDateTime(r.paidAt)}` : 'Non payé',
            lines: [
              `Créé le ${formatDateTime(r.createdAt)}`,
              r.depositConfirmedAt ? `Dépôt confirmé le ${formatDateTime(r.depositConfirmedAt)}` : '',
            ].filter(Boolean),
          },
        ]}
      />

      <AmountSummary amountXaf={r.amountXaf} feeXaf={r.feeXaf} feeRateBp={r.feeRateBp} totalXaf={r.totalXaf} />

      <footer className="receipt__foot">
        <p className="receipt__notice">{r.notice}</p>
        {r.paidAt && <Stamp size="lg" tone="green" title="Payé" sub="IFRIK" date={formatStamp(r.paidAt)} />}
      </footer>
    </article>
  )
}
