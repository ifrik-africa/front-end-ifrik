// Points de collecte : comptes et points où les clients déposent, par pays
import { useState } from 'react'
import { useCollectionPoints } from '../../api/admin'
import { errorMessage } from '../../api/errors'
import { useCountryName } from '../../api/referentials'
import type { CollectionPoint } from '../../api/types'
import { Button } from '../../components/actions/Button'
import { Empty } from '../../components/feedback/Empty'
import { Notice } from '../../components/feedback/Notice'
import { PageHead } from '../../components/navigation/PageHead'
import { Segmented } from '../../components/forms/Segmented'
import { Sheet } from '../../components/overlays/Sheet'
import { SkeletonBlock } from '../../components/feedback/Skeleton'
import { Row, Table, WhoCell } from '../../components/data/Table'
import { Page } from '../../layout/Page'
import { AVAILABILITY, CHANNEL, DETAIL_FIELD } from '../../utils/labels'
import { CollectionPointDialog } from './CollectionPointDialog'

type CountryFilter = 'TD' | 'CM'

export function CollectionPointsPage() {
  const [country, setCountry] = useState<CountryFilter>('TD')
  const [editing, setEditing] = useState<CollectionPoint | 'new' | null>(null)
  const countryName = useCountryName()
  const { data, error, isLoading } = useCollectionPoints(country)

  return (
    <Page>
      <PageHead
        title="Points de collecte"
        meta="Coordonnées affichées au client pour son dépôt, dans le pays de départ."
        actions={
          <Button variant="primary" icon="plus" onClick={() => setEditing('new')}>
            Nouveau point
          </Button>
        }
      />
      <Sheet
        title={countryName(country)}
        aside={
          <Segmented
            label="Pays"
            value={country}
            onChange={setCountry}
            options={[
              { value: 'TD', label: 'Tchad' },
              { value: 'CM', label: 'Cameroun' },
            ]}
          />
        }
      >
        {error && (
          <div className="sheet__body">
            <Notice tone="red" live title="Points indisponibles">
              {errorMessage(error)}
            </Notice>
          </div>
        )}
        {isLoading && <SkeletonBlock lines={4} />}
        {data && data.length === 0 && <Empty title="Aucun point de collecte" icon="pin" />}
        {data && data.length > 0 && (
          <Table
            caption="Points de collecte"
            head={
              <>
                <th>Point</th>
                <th>Canal</th>
                <th>Coordonnées</th>
                <th>Disponibilité</th>
                <th>
                  <span className="sr">Modifier</span>
                </th>
              </>
            }
          >
            {[...data]
              .sort((a, b) => a.displayOrder - b.displayOrder)
              .map((p) => (
                <Row key={p.id}>
                  <WhoCell main={p.label} sub={`Ordre ${p.displayOrder}`} />
                  <td data-label="Canal">{CHANNEL[p.channel]}</td>
                  <td data-label="Coordonnées">
                    {Object.entries(p.details).map(([k, v]) => (
                      <span key={k} className="sub">
                        {DETAIL_FIELD[k] ?? k} : {String(v)}
                      </span>
                    ))}
                  </td>
                  <td data-label="Disponibilité">
                    <span className="chip" data-availability={p.availability}>
                      {AVAILABILITY[p.availability]}
                    </span>
                  </td>
                  <td className="corner">
                    <Button size="sm" variant="ghost" onClick={() => setEditing(p)}>
                      Modifier
                    </Button>
                  </td>
                </Row>
              ))}
          </Table>
        )}
      </Sheet>

      {editing && (
        <CollectionPointDialog
          point={editing === 'new' ? null : editing}
          country={country}
          onClose={() => setEditing(null)}
        />
      )}
    </Page>
  )
}
