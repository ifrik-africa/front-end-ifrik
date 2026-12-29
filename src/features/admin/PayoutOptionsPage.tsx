// Modes de réception par pays : disponible ou à venir, opérateurs Mobile Money
import { useState } from 'react'
import { usePayoutOptions, useUpdatePayoutOption } from '../../api/admin'
import { errorCode, errorMessage } from '../../api/errors'
import { useCountryName } from '../../api/referentials'
import type { Availability, PayoutMethodOption } from '../../api/types'
import { Button } from '../../components/actions/Button'
import { Select } from '../../components/forms/inputs'
import { Notice } from '../../components/feedback/Notice'
import { PageHead } from '../../components/navigation/PageHead'
import { Sheet } from '../../components/overlays/Sheet'
import { SkeletonBlock } from '../../components/feedback/Skeleton'
import { Row, Table, WhoCell } from '../../components/data/Table'
import { useToast } from '../../components/feedback/useToast'
import { Page } from '../../layout/Page'
import { PAYOUT_METHOD } from '../../utils/labels'

function OptionRow({ option }: { option: PayoutMethodOption }) {
  const countryName = useCountryName()
  const [availability, setAvailability] = useState<Availability>(option.availability)
  const mutation = useUpdatePayoutOption()
  const toast = useToast()

  function save() {
    mutation.mutate(
      { id: option.id, availability, operators: option.operators, version: option.version },
      {
        onSuccess: () => toast.show('Mode de réception enregistré.', 'ok'),
        onError: (err) =>
          toast.show(errorCode(err) === 'VERSION_CONFLICT' ? 'Ce mode a changé entre-temps.' : errorMessage(err), 'error'),
      },
    )
  }

  return (
    <Row>
      <WhoCell main={PAYOUT_METHOD[option.method]} sub={countryName(option.country)} />
      <td data-label="Détail">
        {option.method === 'MOBILE_MONEY' && option.operators.length > 0
          ? option.operators.map((o) => (
              <span key={o.code} className="sub">
                {o.label}
              </span>
            ))
          : option.method === 'CASH_PICKUP'
            ? <span className="sub">{option.payoutPoints.filter((p) => p.active).length} point(s) de retrait</span>
            : <span className="sub">—</span>}
      </td>
      <td data-label="Disponibilité">
        <div className="field field--sm">
          <Select aria-label="Disponibilité" value={availability} onChange={(e) => setAvailability(e.target.value as Availability)}>
            <option value="AVAILABLE">Disponible</option>
            <option value="COMING_SOON">À venir</option>
          </Select>
        </div>
      </td>
      <td>
        <Button
          size="sm"
          variant="primary"
          disabled={availability === option.availability}
          busy={mutation.isPending}
          onClick={save}
        >
          Enregistrer
        </Button>
      </td>
    </Row>
  )
}

export function PayoutOptionsPage() {
  const { data, error, isLoading } = usePayoutOptions()
  return (
    <Page>
      <PageHead title="Modes de réception" meta="Un mode «&nbsp;à venir&nbsp;» reste visible du client mais ne peut pas être choisi." />
      <Sheet title="Par pays d'arrivée">
        {error && (
          <div className="sheet__body">
            <Notice tone="red" live title="Modes indisponibles">
              {errorMessage(error)}
            </Notice>
          </div>
        )}
        {isLoading && <SkeletonBlock lines={5} />}
        {data && (
          <Table
            caption="Modes de réception"
            head={
              <>
                <th>Mode</th>
                <th>Détail</th>
                <th>Disponibilité</th>
                <th>
                  <span className="sr">Enregistrer</span>
                </th>
              </>
            }
          >
            {[...data]
              .sort((a, b) => a.country.localeCompare(b.country) || a.method.localeCompare(b.method))
              .map((o) => (
                <OptionRow key={`${o.id}-${o.version}`} option={o} />
              ))}
          </Table>
        )}
      </Sheet>
    </Page>
  )
}
