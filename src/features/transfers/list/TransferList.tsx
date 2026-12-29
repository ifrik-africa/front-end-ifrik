// Liste des transferts du client (fiches compactes)
import { Link } from 'react-router'
import type { TransferSummary } from '../../../api/types'
import { StatusChip } from '../../../components/status/Status'
import { formatAmount, formatDate } from '../../../utils/format'
import './TransferList.css'

export function TransferList({ items }: { items: TransferSummary[] }) {
  return (
    <ul className="tlist">
      {items.map((t) => (
        <li key={t.id}>
          <Link to={`/transferts/${t.id}`}>
            <span className="tlist__ref">
              <span>{t.reference}</span>
              <span>{formatDate(t.createdAt)}</span>
            </span>
            <span className="tlist__amt">{formatAmount(t.amountXaf)} FCFA</span>
            <span className="tlist__who">
              {t.beneficiaryFullName} · {t.originCountry} → {t.destinationCountry}
            </span>
            <StatusChip status={t.status} />
          </Link>
        </li>
      ))}
    </ul>
  )
}
