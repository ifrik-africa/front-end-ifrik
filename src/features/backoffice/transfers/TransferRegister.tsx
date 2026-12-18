// Registre des transferts (liste du back-office et file des dépôts)
import { Link } from 'react-router'
import type { TransferSummary } from '../../../api/types'
import { Icon } from '../../../components/brand/Icon'
import { StatusChip } from '../../../components/status/Status'
import { NumCell, Row, Table, WhoCell } from '../../../components/data/Table'
import { SortHeader } from '../../../components/data/SortHeader'
import { ageInHours, formatAge, formatAmount, shortRef } from '../../../utils/format'
import { useNow } from '../../../utils/useNow'

interface TransferRegisterProps {
  items: TransferSummary[]
  sort: string
  onSort: (sort: string) => void
  /** file de dépôts : ancienneté et retard au-delà de 24 h */
  queue?: boolean
}

export function TransferRegister({ items, sort, onSort, queue }: TransferRegisterProps) {
  const now = useNow()
  return (
    <Table
      queue
      caption="Transferts"
      head={
        <>
          <SortHeader field="reference" sort={sort} onSort={onSort}>
            Référence
          </SortHeader>
          <th>Expéditeur → bénéficiaire</th>
          <SortHeader field="totalXaf" sort={sort} onSort={onSort} className="amt">
            Total XAF
          </SortHeader>
          <SortHeader field="status" sort={sort} onSort={onSort}>
            Statut
          </SortHeader>
          <SortHeader field={queue ? 'updatedAt' : 'createdAt'} sort={sort} onSort={onSort}>
            {queue ? 'En attente depuis' : 'Corridor'}
          </SortHeader>
          <th>
            <span className="sr">Ouvrir</span>
          </th>
        </>
      }
    >
      {items.map((t) => {
        const to = `/bo/transferts/${t.id}`
        return (
          <Row key={t.id} to={to} overdue={queue && ageInHours(t.updatedAt, now) > 24}>
            <NumCell main={shortRef(t.reference)} sub={t.reference} />
            <WhoCell
              main={
                <>
                  {t.senderName ?? '—'} <span className="arrow">→</span> {t.beneficiaryFullName}
                </>
              }
              sub={t.refundRequired ? 'Remboursement à prévoir' : undefined}
            />
            <td className="amt">{formatAmount(t.totalXaf)}</td>
            <td>
              <StatusChip status={t.status} />
            </td>
            <td>
              <span className="sub">
                {queue ? formatAge(t.updatedAt, now) : `${t.originCountry} → ${t.destinationCountry}`}
              </span>
            </td>
            <td>
              <Link className="btn btn--icon btn--sm" to={to} aria-label={`Ouvrir ${t.reference}`}>
                <Icon name="chevronRight" />
              </Link>
            </td>
          </Row>
        )
      })}
    </Table>
  )
}
