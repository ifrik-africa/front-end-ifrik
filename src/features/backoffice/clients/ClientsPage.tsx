// Clients inscrits : recherche, statut d'identité, état du compte, accès au portefeuille
import { useState } from 'react'
import { useClients } from '../../../api/clients'
import { errorMessage } from '../../../api/errors'
import { Button, ButtonLink } from '../../../components/actions/Button'
import { Empty } from '../../../components/feedback/Empty'
import { Field } from '../../../components/forms/Field'
import { Filters } from '../../../components/forms/Filters'
import { MiniStamp } from '../../../components/status/Stamp'
import { Notice } from '../../../components/feedback/Notice'
import { PageHead } from '../../../components/navigation/PageHead'
import { Pager } from '../../../components/navigation/Pager'
import { Sheet } from '../../../components/overlays/Sheet'
import { SkeletonBlock } from '../../../components/feedback/Skeleton'
import { StatusChip } from '../../../components/status/Status'
import { Row, Table, WhoCell } from '../../../components/data/Table'
import { SortHeader } from '../../../components/data/SortHeader'
import { Page } from '../../../layout/Page'
import { formatDate, searchText } from '../../../utils/format'
import { useListParams } from '../../../utils/useListParams'

export function ClientsPage() {
  const list = useListParams('createdAt,desc')
  const [q, setQ] = useState(list.get('q'))
  const { data, error, isLoading } = useClients({
    q: searchText(list.get('q')) || undefined,
    page: list.page,
    size: 20,
    sort: [list.sort],
  })

  return (
    <Page>
      <PageHead title="Clients" meta={data ? `${data.totalElements} client(s)` : undefined} />
      <Sheet title="Annuaire" hint="Recherche par nom, e-mail ou téléphone">
        <Filters onSubmit={() => list.setFilters({ q: q.trim() })}>
          <Field label="Recherche" small className="field--grow">
            {(c) => <input {...c} type="search" value={q} onChange={(e) => setQ(e.target.value)} />}
          </Field>
          <Button type="submit" variant="ghost" icon="search">
            Rechercher
          </Button>
        </Filters>

        {error && (
          <div className="sheet__body">
            <Notice tone="red" live title="Liste indisponible">
              {errorMessage(error)}
            </Notice>
          </div>
        )}
        {isLoading && <SkeletonBlock lines={5} />}
        {data && data.items.length === 0 && <Empty title="Aucun client" icon="users" />}
        {data && data.items.length > 0 && (
          <>
            <Table
              caption="Clients"
              head={
                <>
                  <SortHeader field="displayName" sort={list.sort} onSort={list.setSort}>
                    Client
                  </SortHeader>
                  <SortHeader field="email" sort={list.sort} onSort={list.setSort}>
                    Contact
                  </SortHeader>
                  <th>Identité</th>
                  <SortHeader field="createdAt" sort={list.sort} onSort={list.setSort}>
                    Inscrit le
                  </SortHeader>
                  <th>Compte</th>
                  <th>
                    <span className="sr">Portefeuille</span>
                  </th>
                </>
              }
            >
              {data.items.map((c) => (
                <Row key={c.id}>
                  <WhoCell main={c.displayName} />
                  <WhoCell label="Contact" main={c.email ?? c.phone} sub={c.email ? c.phone : 'Créé au guichet'} />
                  <td data-label="Identité">
                    <StatusChip kind="kyc" status={c.kycStatus} />
                  </td>
                  <td data-label="Inscrit le">{formatDate(c.createdAt)}</td>
                  <td data-label="Compte">
                    <MiniStamp tone={c.enabled ? 'green' : 'red'}>{c.enabled ? 'Actif' : 'Désactivé'}</MiniStamp>
                  </td>
                  <td className="corner">
                    {c.kycStatus === 'VALIDATED' && (
                      <ButtonLink to={`/bo/clients/${c.id}/portefeuille`} size="sm" variant="ghost" icon="wallet">
                        Portefeuille
                      </ButtonLink>
                    )}
                  </td>
                </Row>
              ))}
            </Table>
            <Pager
              page={data.page}
              totalPages={data.totalPages}
              totalElements={data.totalElements}
              size={data.size}
              onPage={list.setPage}
            />
          </>
        )}
      </Sheet>
    </Page>
  )
}
