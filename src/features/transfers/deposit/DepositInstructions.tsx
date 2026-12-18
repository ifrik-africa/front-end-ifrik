// Instructions de dépôt : total et référence à mentionner, points de collecte du pays de départ
import { Fragment } from 'react'
import type { CollectionPoint, TransferDepositInstructions } from '../../../api/types'
import { CopyButton } from '../../../components/actions/CopyButton'
import { Icon } from '../../../components/brand/Icon'
import type { IconName } from '../../../components/brand/icons'
import { DemoNotice } from '../../../components/feedback/Notice'
import { formatXaf } from '../../../utils/format'
import { CHANNEL, DETAIL_FIELD } from '../../../utils/labels'
import './DepositInstructions.css'

const CHANNEL_ICON: Record<CollectionPoint['channel'], IconName> = { BANK: 'cash', PARTNER: 'pin', MOBILE_MONEY: 'wallet' }

function PointItem({ point }: { point: CollectionPoint }) {
  const soon = point.availability === 'COMING_SOON'
  return (
    <li className="dpoint" data-availability={point.availability}>
      <span data-icon="">
        <Icon name={CHANNEL_ICON[point.channel]} />
      </span>
      <strong>
        {point.label} <span className="chip">{soon ? 'À venir' : CHANNEL[point.channel]}</span>
      </strong>
      {!soon && Object.keys(point.details).length > 0 && (
        <dl>
          {Object.entries(point.details).map(([k, v]) => (
            <Fragment key={k}>
              <dt>{DETAIL_FIELD[k] ?? k}</dt>
              <dd>{String(v)}</dd>
              {k === 'accountNumber' ? <CopyButton value={String(v)} /> : <span />}
            </Fragment>
          ))}
        </dl>
      )}
    </li>
  )
}

export function DepositInstructions({ data }: { data: TransferDepositInstructions }) {
  return (
    <>
      <div className="amount-due">
        <span>Montant total à déposer</span>
        <strong>{formatXaf(data.totalXaf)}</strong>
        <small>
          Référence à mentionner : <span className="ref">{data.reference}</span>{' '}
          <CopyButton value={data.reference} label="Copier la référence" />
        </small>
      </div>
      {data.deposit.demo && <DemoNotice>{data.deposit.demoNotice}</DemoNotice>}
      <ul className="dpoints" aria-label={`Points de dépôt au ${data.deposit.countryName}`}>
        {[...data.deposit.points]
          .sort((a, b) => a.displayOrder - b.displayOrder)
          .map((p) => (
            <PointItem key={p.id} point={p} />
          ))}
      </ul>
    </>
  )
}
