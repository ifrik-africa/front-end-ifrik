// Relevé UV : opérations datées, entrées (+) et sorties (−), solde après chaque ligne
import type { PageResponse, UvOperation } from '../../api/types'
import { formatAmount, formatDate, formatTime, operationNumber, signedAmount } from '../../utils/format'
import { UV_OPERATION } from '../../utils/labels'
import { Row, Table, WhoCell } from '../data/Table'
import { Empty } from '../feedback/Empty'
import { Pager } from '../navigation/Pager'
import './OperationsTable.css'

interface OperationsTableProps {
  data: PageResponse<UvOperation>
  caption: string
  onPage?: (page: number) => void
  empty?: string
  /** précision sous le libellé, à la place de la contrepartie */
  detail?: (o: UvOperation) => string | undefined
}

export function OperationsTable({
  data,
  caption,
  onPage,
  empty = 'Aucune opération pour le moment',
  detail,
}: OperationsTableProps) {
  if (data.items.length === 0) return <Empty title={empty} icon="list" />
  return (
    <>
      <Table
        className="ledger"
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
            <WhoCell main={UV_OPERATION[o.type] ?? o.type} sub={detail?.(o) ?? o.counterparty ?? undefined} />
            <td className="mono">{o.reference ?? operationNumber(o.operationId)}</td>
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
