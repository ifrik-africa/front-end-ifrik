// Demandes de l'agence : recherche par référence, nom ou téléphone, files par statut
import { useState } from 'react'
import { Link } from 'react-router'
import { useDeskRequests } from '../../../api/deskRequests'
import { errorMessage } from '../../../api/errors'
import type { CounterRequest } from '../../../api/types'
import { Button, ButtonLink } from '../../../components/actions/Button'
import { Icon } from '../../../components/brand/Icon'
import { SortHeader } from '../../../components/data/SortHeader'
import { NumCell, Row, Table, WhoCell } from '../../../components/data/Table'
import { Empty } from '../../../components/feedback/Empty'
import { Notice } from '../../../components/feedback/Notice'
import { SkeletonBlock } from '../../../components/feedback/Skeleton'
import { Field } from '../../../components/forms/Field'
import { Filters } from '../../../components/forms/Filters'
import { PageHead } from '../../../components/navigation/PageHead'
import { Pager } from '../../../components/navigation/Pager'
import { Tabs } from '../../../components/navigation/Tabs'
import { Sheet, SheetBody } from '../../../components/overlays/Sheet'
import { StatusChip } from '../../../components/status/Status'
import { Page } from '../../../layout/Page'
import { formatAmount, formatDate, searchText, shortRef } from '../../../utils/format'
import { useListParams, type ListParams } from '../../../utils/useListParams'
import { VIEW_STATUS, type RequestView } from './requestView'

type View = RequestView | 'all'

const VIEWS: { value: View; label: string }[] = [
  { value: 'all', label: 'Toutes' },
  { value: 'collect', label: 'À encaisser' },
  { value: 'collected', label: 'Encaissées' },
  { value: 'paid', label: 'Payées' },
  { value: 'stopped', label: 'Annulées' },
]

function SearchForm({ initial, onSearch }: { initial: string; onSearch: (q: string) => void }) {
  const [text, setText] = useState(initial)
  return (
    <Filters onSubmit={() => onSearch(text.trim())}>
      <Field label="Référence, nom ou téléphone du client" small className="field--grow">
        {(c) => (
          <input
            {...c}
            type="search"
            autoComplete="off"
            placeholder="IFK-…"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        )}
      </Field>
      <Button type="submit" variant="primary" icon="search">
        Rechercher
      </Button>
    </Filters>
  )
}

function RequestsTable({ items, list }: { items: CounterRequest[]; list: ListParams }) {
  const sortable = { sort: list.sort, onSort: list.setSort }
  return (
    <Table
      queue
      caption="Demandes de transfert"
      head={
        <>
          <SortHeader field="reference" {...sortable}>
            Référence
          </SortHeader>
          <th>Client → bénéficiaire</th>
          <th className="amt">Total FCFA</th>
          <th>Statut</th>
          <SortHeader field="createdAt" {...sortable}>
            Enregistrée le
          </SortHeader>
          <th>
            <span className="sr">Ouvrir</span>
          </th>
        </>
      }
    >
      {items.map((r) => {
        const to = `/guichet/demandes/${r.reference}`
        return (
          <Row key={r.id} to={to}>
            <NumCell main={shortRef(r.reference)} sub={r.reference} />
            <WhoCell
              main={
                <>
                  {r.clientName} <span className="arrow">→</span> {r.beneficiary.fullName}
                </>
              }
              sub={`${r.clientPhone} · ${r.originCountry} → ${r.destinationCountry}`}
            />
            <td className="amt">{formatAmount(r.totalXaf)}</td>
            <td>
              <StatusChip kind="requestShort" status={r.status} />
            </td>
            <td>
              <span className="sub">{formatDate(r.createdAt)}</span>
            </td>
            <td>
              <Link className="btn btn--icon btn--sm" to={to} aria-label={`Ouvrir ${r.reference}`}>
                <Icon name="chevronRight" />
              </Link>
            </td>
          </Row>
        )
      })}
    </Table>
  )
}

export function RequestsPage() {
  const list = useListParams('createdAt,desc')
  const view = (list.get('vue') || 'all') as View
  const q = list.get('q')
  const { data, error, isLoading } = useDeskRequests({
    q: searchText(q) || undefined,
    status: view === 'all' ? undefined : VIEW_STATUS[view],
    page: list.page,
    size: 20,
    sort: [list.sort],
  })

  return (
    <Page>
      <PageHead
        title="Demandes de transfert"
        meta="Saisies ou encaissées dans votre agence."
        actions={
          <ButtonLink to="/guichet/nouvelle-demande" variant="gold" icon="plus">
            Nouvelle demande de transfert
          </ButtonLink>
        }
      />
      <Sheet title="Retrouver une demande">
        <SearchForm key={q} initial={q} onSearch={(text) => list.setFilters({ q: text })} />
        <Tabs<View>
          label="Demandes par statut"
          tabs={VIEWS}
          value={view}
          onChange={(v) => list.setFilters({ vue: v === 'all' ? undefined : v })}
        />
        {error && (
          <SheetBody>
            <Notice tone="red" live title="Liste indisponible">
              {errorMessage(error)}
            </Notice>
          </SheetBody>
        )}
        {isLoading && <SkeletonBlock lines={5} />}
        {data && data.items.length === 0 && (
          <Empty
            title="Aucune demande"
            icon="search"
            action={
              q && (
                <ButtonLink to={`/guichet/transferts?ref=${encodeURIComponent(q.toUpperCase())}`} variant="ghost">
                  Chercher dans les transferts en espèces
                </ButtonLink>
              )
            }
          >
            {q
              ? 'Un retrait à payer, saisi dans une autre agence, se cherche par sa référence dans Transferts en espèces.'
              : 'Les demandes saisies au guichet apparaîtront ici.'}
          </Empty>
        )}
        {data && data.items.length > 0 && (
          <>
            <RequestsTable items={data.items} list={list} />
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
