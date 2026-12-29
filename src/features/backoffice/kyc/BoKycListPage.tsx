// Dossiers KYC : onglets par statut (soumis par défaut), pour le back-office ou un super partenaire habilité
import { useState } from 'react'
import { Link } from 'react-router'
import { useKycList } from '../../../api/boKyc'
import { useDashboard } from '../../../api/dashboard'
import { errorMessage } from '../../../api/errors'
import type { KycScope } from '../../../api/keys'
import type { KycStatus } from '../../../api/types'
import { Button } from '../../../components/actions/Button'
import { Empty } from '../../../components/feedback/Empty'
import { Field } from '../../../components/forms/Field'
import { Filters } from '../../../components/forms/Filters'
import { Icon } from '../../../components/brand/Icon'
import { Notice } from '../../../components/feedback/Notice'
import { PageHead } from '../../../components/navigation/PageHead'
import { Pager } from '../../../components/navigation/Pager'
import { Sheet } from '../../../components/overlays/Sheet'
import { SkeletonBlock } from '../../../components/feedback/Skeleton'
import { StatusChip } from '../../../components/status/Status'
import { NumCell, Row, Table, WhoCell } from '../../../components/data/Table'
import { SortHeader } from '../../../components/data/SortHeader'
import { Tabs } from '../../../components/navigation/Tabs'
import { Page } from '../../../layout/Page'
import { formatDate, formatDateTime, searchText } from '../../../utils/format'
import { KYC_STATUS } from '../../../utils/labels'
import { useListParams } from '../../../utils/useListParams'

const TABS: (KycStatus | 'ALL')[] = ['SUBMITTED', 'COMPLEMENT_REQUESTED', 'VALIDATED', 'REJECTED', 'DRAFT', 'ALL']

export function BoKycListPage({ scope = 'staff' }: { scope?: KycScope }) {
  // le super partenaire voit les dossiers contrôlés par ses agents, sans recherche ni compteurs
  const staff = scope === 'staff'
  const list = useListParams('submittedAt,asc')
  const tab = (list.get('status') || 'SUBMITTED') as KycStatus | 'ALL'
  const [q, setQ] = useState(list.get('q'))
  const { data: dashboard } = useDashboard(staff)
  const { data, error, isLoading } = useKycList(scope, {
    status: tab === 'ALL' ? undefined : [tab],
    q: searchText(list.get('q')) || undefined,
    page: list.page,
    size: 20,
    sort: [list.sort],
  })

  return (
    <Page>
      <PageHead
        title="Dossiers KYC"
        meta={
          staff
            ? "Vérification de l'identité des clients avant leur premier envoi."
            : 'Identités contrôlées au guichet par vos agents, à approuver avant le premier envoi.'
        }
      />
      <Sheet
        aside={
          <Tabs
            label="Statut des dossiers"
            value={tab}
            onChange={(v) => list.setFilters({ status: v })}
            tabs={TABS.map((s) => ({
              value: s,
              label: s === 'ALL' ? 'Tous' : KYC_STATUS[s],
              count: s === 'ALL' ? undefined : dashboard?.kycByStatus[s],
            }))}
          />
        }
      >
        {staff && (
          <Filters onSubmit={() => list.setFilters({ q: q.trim() })}>
            <Field label="Recherche" small className="field--grow">
              {(c) => (
                <input {...c} type="search" placeholder="Nom, e-mail, téléphone" value={q} onChange={(e) => setQ(e.target.value)} />
              )}
            </Field>
            <Button type="submit" variant="ghost" icon="search">
              Rechercher
            </Button>
          </Filters>
        )}

        {error && (
          <div className="sheet__body">
            <Notice tone="red" live title="Liste indisponible">
              {errorMessage(error)}
            </Notice>
          </div>
        )}
        {isLoading && <SkeletonBlock lines={5} />}
        {data && data.items.length === 0 && <Empty title="Aucun dossier" icon="userCheck" />}
        {data && data.items.length > 0 && (
          <>
            <Table
              queue
              caption="Dossiers KYC"
              head={
                <>
                  <SortHeader field="submittedAt" sort={list.sort} onSort={list.setSort}>
                    Soumis le
                  </SortHeader>
                  <SortHeader field="lastName" sort={list.sort} onSort={list.setSort}>
                    Client
                  </SortHeader>
                  <th>Pays de résidence</th>
                  <th>Statut</th>
                  <th>
                    <span className="sr">Ouvrir</span>
                  </th>
                </>
              }
            >
              {data.items.map((k) => {
                const to = `${staff ? '/bo' : '/partenaire'}/kyc/${k.id}`
                return (
                  <Row key={k.id} to={to}>
                    <NumCell main={k.submittedAt ? formatDate(k.submittedAt) : '—'} sub={k.submittedAt ? formatDateTime(k.submittedAt).split(' à ')[1] : 'non soumis'} />
                    <WhoCell
                      main={[k.firstNames, k.lastName].filter(Boolean).join(' ') || 'Sans nom'}
                      sub={[k.phone, k.email].filter(Boolean).join(' · ')}
                    />
                    <td className="wide">{k.residenceCountry ?? '—'}</td>
                    <td className="corner">
                      <StatusChip kind="kyc" status={k.status} />
                    </td>
                    <td className="wide">
                      <Link className="btn btn--icon btn--sm" to={to} aria-label="Ouvrir le dossier">
                        <Icon name="chevronRight" />
                      </Link>
                    </td>
                  </Row>
                )
              })}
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
