// Demandes de transfert en fiches compactes (accueil du guichet, fiche client)
import { Link } from 'react-router'
import type { CounterRequest } from '../../../api/types'
import { StatusChip } from '../../../components/status/Status'
import { formatDate, formatXaf } from '../../../utils/format'
import '../../transfers/list/TransferList.css'

export function RequestList({ items }: { items: CounterRequest[] }) {
  return (
    <ul className="tlist">
      {items.map((r) => (
        <li key={r.id}>
          <Link to={`/guichet/demandes/${r.reference}`}>
            <span className="tlist__ref">
              <span>{r.reference}</span>
              <span>{formatDate(r.createdAt)}</span>
            </span>
            <span className="tlist__amt">{formatXaf(r.totalXaf)}</span>
            <span className="tlist__who">
              {r.clientName} → {r.beneficiary.fullName}
            </span>
            <StatusChip kind="requestShort" status={r.status} />
          </Link>
        </li>
      ))}
    </ul>
  )
}
