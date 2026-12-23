// Tableau des agences : solde UV (alerte sous le seuil), commissions, statut ; type et pays pour le back-office
import type { Agency } from '../../api/types'
import { Row, Table, WhoCell } from '../../components/data/Table'
import { StatusChip } from '../../components/status/Status'
import { formatAmount } from '../../utils/format'
import { AGENCY_TYPE, countryLabel } from '../../utils/labels'
import { isLow } from './lowBalance'

interface AgencyTableProps {
  items: Agency[]
  linkTo: (a: Agency) => string
  /** colonne « Type » (super partenaire ou agent, pays) */
  showType?: boolean
}

export function AgencyTable({ items, linkTo, showType }: AgencyTableProps) {
  return (
    <Table
      caption="Agences"
      head={
        <>
          <th>Agence</th>
          {showType && <th>Type</th>}
          <th>Ville</th>
          <th>Responsable</th>
          <th className="amt">Solde UV</th>
          <th className="amt">Commissions</th>
          <th>Statut</th>
        </>
      }
    >
      {items.map((a) => (
        <Row key={a.id} to={linkTo(a)}>
          <WhoCell main={a.name} sub={a.code} />
          {showType && <WhoCell main={AGENCY_TYPE[a.type]} sub={countryLabel(a.country)} />}
          <td>{a.city}</td>
          <td>{a.managerName}</td>
          <td className="amt">
            {formatAmount(a.uvBalanceXaf)}
            {isLow(a) && <span className="sub">sous le seuil</span>}
          </td>
          <td className="amt">{formatAmount(a.commissionBalanceXaf)}</td>
          <td>
            <StatusChip kind="agency" status={a.status} />
          </td>
        </Row>
      ))}
    </Table>
  )
}
