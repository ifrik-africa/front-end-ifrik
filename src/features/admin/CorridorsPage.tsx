// Corridors et frais : taux par sens, activation
import { useState } from 'react'
import { useUpdateCorridor } from '../../api/admin'
import { errorCode, errorMessage, fieldErrors } from '../../api/errors'
import { useCorridors, useCountryName } from '../../api/referentials'
import type { Corridor } from '../../api/types'
import { Button } from '../../components/actions/Button'
import { FieldError } from '../../components/forms/Field'
import { SuffixInput } from '../../components/forms/inputs'
import { Notice } from '../../components/feedback/Notice'
import { PageHead } from '../../components/navigation/PageHead'
import { Sheet } from '../../components/overlays/Sheet'
import { SkeletonBlock } from '../../components/feedback/Skeleton'
import { Switch } from '../../components/forms/Switch'
import { Row, Table, WhoCell } from '../../components/data/Table'
import { useToast } from '../../components/feedback/useToast'
import { Page } from '../../layout/Page'

/** ligne éditable ; remontée à neuf après chaque enregistrement (clé = version) */
function CorridorRow({ corridor }: { corridor: Corridor }) {
  const countryName = useCountryName()
  const [rate, setRate] = useState(String(corridor.feeRateBp / 100).replace('.', ','))
  const [active, setActive] = useState(corridor.active)
  const mutation = useUpdateCorridor()
  const toast = useToast()

  const bp = Math.round(Number(rate.replace(',', '.')) * 100)
  const changed = bp !== corridor.feeRateBp || active !== corridor.active
  const error = fieldErrors(mutation.error).feeRateBp

  function save() {
    mutation.mutate(
      { id: corridor.id, feeRateBp: bp, active, version: corridor.version },
      {
        onSuccess: () => toast.show('Corridor enregistré.', 'ok'),
        onError: (err) => {
          if (!fieldErrors(err).feeRateBp)
            toast.show(errorCode(err) === 'VERSION_CONFLICT' ? 'Le corridor a changé entre-temps.' : errorMessage(err), 'error')
        },
      },
    )
  }

  return (
    <Row>
      <WhoCell
        main={
          <>
            {countryName(corridor.originCountry)} <span className="arrow">→</span> {countryName(corridor.destinationCountry)}
          </>
        }
        sub={`${corridor.originCountry} → ${corridor.destinationCountry}`}
      />
      <td data-label="Frais">
        <div className={error ? 'field field--sm is-invalid' : 'field field--sm'}>
          <SuffixInput
            suffix="%"
            inputMode="decimal"
            aria-label="Taux de frais"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
          />
          {error && <FieldError>{error}</FieldError>}
        </div>
      </td>
      <td data-label="Statut">
        <Switch label={active ? 'Actif' : 'Inactif'} checked={active} onChange={(e) => setActive(e.target.checked)} />
      </td>
      <td>
        <Button size="sm" variant="primary" disabled={!changed || Number.isNaN(bp)} busy={mutation.isPending} onClick={save}>
          Enregistrer
        </Button>
      </td>
    </Row>
  )
}

export function CorridorsPage() {
  const { data, error, isLoading } = useCorridors()
  return (
    <Page>
      <PageHead title="Corridors et frais" meta="Le taux s'applique au montant envoyé ; il est repris dans chaque devis." />
      <Sheet title="Sens de transfert">
        {error && (
          <div className="sheet__body">
            <Notice tone="red" live title="Corridors indisponibles">
              {errorMessage(error)}
            </Notice>
          </div>
        )}
        {isLoading && <SkeletonBlock lines={3} />}
        {data && (
          <Table
            caption="Corridors"
            head={
              <>
                <th>Sens</th>
                <th>Frais</th>
                <th>Statut</th>
                <th>
                  <span className="sr">Enregistrer</span>
                </th>
              </>
            }
          >
            {data.map((c) => (
              <CorridorRow key={`${c.id}-${c.version}`} corridor={c} />
            ))}
          </Table>
        )}
      </Sheet>
    </Page>
  )
}
