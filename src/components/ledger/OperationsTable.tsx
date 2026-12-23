// Relevé UV : opérations datées, entrées (+) et sorties (−), solde après chaque ligne
import type { PageResponse, UvOperation } from '../../api/types'
import { formatAmount, formatDate, formatTime, signedAmount } from '../../utils/format'
import { UV_OPERATION } from '../../utils/labels'
import { Row, Table, WhoCell } from '../data/Table'
import { Empty } from '../feedback/Empty'
import { Pager } from '../navigation/Pager'

interface OperationsTableProps {
  data: PageResponse<UvOperation>
  caption: string
  onPage?: (page: number) => void
  empty?: string
}

export function OperationsTable({ data, caption, onPage, empty = 'Aucune opération pour le moment' }: OperationsTableProps) {
  if (data.items.length === 0) return <Empty title={empty} icon="list" />
  return (
    <>
      <Table
        caption={caption}
        head={
          <>
            <th>Date</th>
            <th>Opération</th>
            <th>Référence</th>
            <th className="amt">Montant</th>
            <th className="amt">Solde</th>
          </>
        }
      >
        {data.items.map((o) => (
          <Row key={o.id}>
            <WhoCell main={formatDate(o.createdAt)} sub={formatTime(o.createdAt)} />
            <WhoCell main={UV_OPERATION[o.type] ?? o.type} sub={o.counterparty ?? undefined} />
            <td className="mono">{o.reference ?? '—'}</td>
            <td className="amt">{signedAmount(o.amountXaf)}</td>
            <td className="amt">{formatAmount(o.balanceAfterXaf)}</td>
          </Row>
        ))}
      </Table>
      {onPage && (
        <Pager
          page={data.page}
          totalPages={data.totalPages}
          totalElements={data.totalElements}
          size={data.size}
          onPage={onPage}
        />
      )}
    </>
  )
}
