// Barème des opérations par pays : limites, frais, taxe, commissions de l'agent et du super partenaire ; modification (admin)
import { useState } from 'react'
import { errorMessage } from '../../../api/errors'
import { useTariffs } from '../../../api/tariffs'
import type { Tariff, UvOperationType } from '../../../api/types'
import { useSession } from '../../../auth/useSession'
import { Button } from '../../../components/actions/Button'
import { Row, Table, WhoCell } from '../../../components/data/Table'
import { Notice } from '../../../components/feedback/Notice'
import { SkeletonBlock } from '../../../components/feedback/Skeleton'
import { PageHead } from '../../../components/navigation/PageHead'
import { Sheet } from '../../../components/overlays/Sheet'
import { Page } from '../../../layout/Page'
import { formatAmount, formatRate, formatXaf } from '../../../utils/format'
import { countryLabel, UV_OPERATION } from '../../../utils/labels'
import { TariffDialog } from './TariffDialog'

const ORDER: UvOperationType[] = ['DEPOSIT', 'WITHDRAWAL', 'P2P', 'MERCHANT_PAYMENT', 'CASH_IN', 'CASH_OUT']

function TariffTable({ items, onEdit }: { items: Tariff[]; onEdit?: (t: Tariff) => void }) {
  const sorted = [...items].sort((x, y) => ORDER.indexOf(x.type) - ORDER.indexOf(y.type))
  return (
    <Table
      caption="Barème"
      head={
        <>
          <th>Opération</th>
          <th className="amt">Montant</th>
          <th>Frais</th>
          <th>Taxe</th>
          <th>Commissions</th>
          {onEdit && (
            <th>
              <span className="sr">Modifier</span>
            </th>
          )}
        </>
      }
    >
      {sorted.map((t) => (
        <Row key={t.id}>
          <WhoCell main={UV_OPERATION[t.type]} />
          <td className="amt" data-label="Montant">
            {formatAmount(t.minAmountXaf)} – {formatAmount(t.maxAmountXaf)}
          </td>
          <WhoCell
            label="Frais"
            main={formatRate(t.feeRateBp)}
            sub={`min ${formatXaf(t.feeMinXaf)} · max ${formatXaf(t.feeMaxXaf)}`}
          />
          <WhoCell
            label="Taxe"
            main={formatRate(t.taxRateBp)}
            sub={t.taxFlatXaf > 0 ? `+ ${formatXaf(t.taxFlatXaf)}` : undefined}
          />
          <WhoCell
            label="Commissions"
            main={`Agent ${formatRate(t.agentCommissionBp)}`}
            sub={`Super partenaire ${formatRate(t.superPartnerCommissionBp)}`}
          />
          {onEdit && (
            <td className="corner">
              <Button size="sm" variant="ghost" icon="settings" onClick={() => onEdit(t)}>
                Modifier
              </Button>
            </td>
          )}
        </Row>
      ))}
    </Table>
  )
}

export function TariffsPage() {
  const admin = useSession()?.user.role === 'ADMIN'
  const { data, error, isLoading } = useTariffs()
  const [editing, setEditing] = useState<Tariff | null>(null)

  return (
    <Page>
      <PageHead
        title="Barème des opérations"
        meta="Frais, taxes et commissions des dépôts, retraits, envois, paiements et transferts au guichet."
      />
      {error && (
        <Notice tone="red" live title="Barème indisponible">
          {errorMessage(error)}
        </Notice>
      )}
      {isLoading && (
        <Sheet>
          <SkeletonBlock lines={6} />
        </Sheet>
      )}
      {data &&
        ['TD', 'CM'].map((country) => (
          <Sheet key={country} title={countryLabel(country)} hint="Taux sur le montant de l'opération">
            <TariffTable items={data.filter((t) => t.country === country)} onEdit={admin ? setEditing : undefined} />
          </Sheet>
        ))}
      {editing && <TariffDialog key={`${editing.id}-${editing.version}`} tariff={editing} onClose={() => setEditing(null)} />}
    </Page>
  )
}
