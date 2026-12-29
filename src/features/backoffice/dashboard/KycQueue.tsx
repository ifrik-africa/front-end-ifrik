// Plus anciens dossiers KYC soumis
import { Link } from 'react-router'
import type { KycQueueEntry, QueueOf } from '../../../api/types'
import { ButtonLink } from '../../../components/actions/Button'
import { Empty } from '../../../components/feedback/Empty'
import { Icon } from '../../../components/brand/Icon'
import { CountBadge, Sheet } from '../../../components/overlays/Sheet'
import { Row, Table, WhoCell } from '../../../components/data/Table'
import { ageInHours, formatAge, formatDateTime } from '../../../utils/format'

export function KycQueue({ queue, now }: { queue: QueueOf<KycQueueEntry>; now: number }) {
  return (
    <Sheet
      title="Dossiers KYC à examiner"
      hint="Identité des clients à vérifier"
      aside={
        <>
          {queue.count > 0 && <CountBadge>{queue.count}</CountBadge>}
          <ButtonLink to="/bo/kyc" variant="ghost" size="sm">
            Tous les dossiers
          </ButtonLink>
        </>
      }
    >
      {queue.oldest.length === 0 ? (
        <Empty title="Aucun dossier en attente" icon="check" />
      ) : (
        <Table
          caption="Dossiers KYC à examiner"
          head={
            <>
              <th>Client</th>
              <th>Soumis le</th>
              <th>Attente</th>
              <th>
                <span className="sr">Ouvrir</span>
              </th>
            </>
          }
        >
          {queue.oldest.map((k) => {
            const to = `/bo/kyc/${k.kycFileId}`
            return (
              <Row key={k.kycFileId} to={to} overdue={ageInHours(k.submittedAt, now) > 48}>
                <WhoCell main={k.clientName ?? 'Client'} />
                <td data-label="Soumis le">
                  <span className="sub">{formatDateTime(k.submittedAt)}</span>
                </td>
                <td data-label="Attente">
                  <span className="sub">{formatAge(k.submittedAt, now)}</span>
                </td>
                <td className="corner">
                  <Link className="btn btn--icon btn--sm" to={to} aria-label={`Examiner le dossier de ${k.clientName ?? 'ce client'}`}>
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
