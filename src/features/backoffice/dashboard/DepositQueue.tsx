// Plus anciens justificatifs à vérifier
import { Link } from 'react-router'
import type { DepositQueueEntry, QueueOf } from '../../../api/types'
import { ButtonLink } from '../../../components/actions/Button'
import { Empty } from '../../../components/feedback/Empty'
import { Icon } from '../../../components/brand/Icon'
import { CountBadge, Sheet } from '../../../components/overlays/Sheet'
import { NumCell, Row, Table, WhoCell } from '../../../components/data/Table'
import { ageInHours, formatAge, formatAmount, formatStamp, shortRef } from '../../../utils/format'

export function DepositQueue({ queue, now }: { queue: QueueOf<DepositQueueEntry>; now: number }) {
  return (
    <Sheet
      title="Dépôts à vérifier"
      hint="Les plus anciens d'abord"
      aside={
        <>
          {queue.count > 0 && <CountBadge>{queue.count}</CountBadge>}
          <ButtonLink to="/bo/depots" variant="ghost" size="sm">
            Toute la file
          </ButtonLink>
        </>
      }
    >
      {queue.oldest.length === 0 ? (
        <Empty title="Aucun dépôt en attente" icon="check" />
      ) : (
        <Table
          queue
          caption="Dépôts à vérifier"
          head={
            <>
              <th>Référence</th>
              <th>Expéditeur</th>
              <th className="amt">Total FCFA</th>
              <th>Attente</th>
              <th>Envoyé</th>
              <th>
                <span className="sr">Ouvrir</span>
              </th>
            </>
          }
        >
          {queue.oldest.map((d) => {
            const to = `/bo/transferts/${d.transferId}`
            return (
              <Row key={d.depositProofId} to={to} overdue={ageInHours(d.proofSubmittedAt, now) > 24}>
                <NumCell main={shortRef(d.reference)} sub={d.reference} />
                <WhoCell main={d.senderName ?? '—'} />
                <td className="amt">{formatAmount(d.totalXaf)}</td>
                <td>
                  <span className="sub">{formatAge(d.proofSubmittedAt, now)}</span>
                </td>
                <td>
                  <span className="sub">{formatStamp(d.proofSubmittedAt)}</span>
                </td>
                <td>
                  <Link className="btn btn--icon btn--sm" to={to} aria-label={`Vérifier ${d.reference}`}>
                    <Icon name="chevronRight" />
                  </Link>
                </td>
              </Row>
            )
          })}
        </Table>
      )}
    </Sheet>
  )
}
