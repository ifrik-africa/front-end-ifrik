// Demandes d'UV : date, agence, montant, versement, statut ; boutons de décision pour celles en attente
import type { PageResponse, UvRequest } from '../../api/types'
import { Button } from '../../components/actions/Button'
import { NumCell, Row, Table, WhoCell } from '../../components/data/Table'
import { Empty } from '../../components/feedback/Empty'
import { Pager } from '../../components/navigation/Pager'
import { StatusChip } from '../../components/status/Status'
import { formatAmount, formatDate, formatTime } from '../../utils/format'

export type Decision = { request: UvRequest; approve: boolean }

interface UvRequestsTableProps {
  data: PageResponse<UvRequest>
  /** colonne « Agence » (demandes reçues) */
  showAgency?: boolean
  onDecide?: (d: Decision) => void
  onPage?: (page: number) => void
  empty?: string
}

export function UvRequestsTable({ data, showAgency, onDecide, onPage, empty = 'Aucune demande' }: UvRequestsTableProps) {
  if (data.items.length === 0) return <Empty title={empty} icon="payout" />
  return (
    <>
      <Table
        caption="Demandes d'UV"
        head={
          <>
            <th>Date</th>
            {showAgency && <th>Agence</th>}
            <th className="amt">Montant</th>
            <th>Versement</th>
            <th>Statut</th>
            {onDecide && (
              <th>
                <span className="sr">Décision</span>
              </th>
            )}
          </>
        }
      >
        {data.items.map((r) => (
          <Row key={r.id}>
            <NumCell main={formatDate(r.createdAt)} sub={formatTime(r.createdAt)} />
            {showAgency && <WhoCell label="Agence" main={r.agencyName} sub={r.agencyCode} />}
            <td className="amt" data-label="Montant">
              {formatAmount(r.amountXaf)}
            </td>
            <td className="mono" data-label="Versement">
              {r.paymentReference ?? '—'}
            </td>
            <WhoCell
              label="Statut"
              main={<StatusChip kind="uvRequest" status={r.status} />}
              sub={r.reason ?? (r.decidedAt ? `le ${formatDate(r.decidedAt)}` : undefined)}
            />
            {onDecide && (
              <td>
                {r.status === 'PENDING' && (
                  <div className="pagehead__actions">
                    <Button size="sm" variant="primary" icon="check" onClick={() => onDecide({ request: r, approve: true })}>
                      Accepter
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => onDecide({ request: r, approve: false })}>
                      Refuser
                    </Button>
                  </div>
                )}
              </td>
            )}
          </Row>
        ))}
      </Table>
      {onPage && (
        <Pager page={data.page} totalPages={data.totalPages} totalElements={data.totalElements} size={data.size} onPage={onPage} />
      )}
    </>
  )
}
