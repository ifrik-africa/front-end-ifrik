// Réseau IFRIK : UV en circulation, super partenaires et agents (filtres), création d'un super partenaire (admin)
import { useState } from 'react'
import { errorMessage } from '../../../api/errors'
import { useAgencies, useUvPosition } from '../../../api/network'
import type { AgencyStatus, AgencyType } from '../../../api/types'
import { useSession } from '../../../auth/useSession'
import { Button } from '../../../components/actions/Button'
import { CounterLine } from '../../../components/data/CounterLine'
import { Empty } from '../../../components/feedback/Empty'
import { Notice } from '../../../components/feedback/Notice'
import { SkeletonBlock } from '../../../components/feedback/Skeleton'
import { Field } from '../../../components/forms/Field'
import { Filters } from '../../../components/forms/Filters'
import { Select } from '../../../components/forms/inputs'
import { PageHead } from '../../../components/navigation/PageHead'
import { Pager } from '../../../components/navigation/Pager'
import { Sheet } from '../../../components/overlays/Sheet'
import { Page } from '../../../layout/Page'
import { formatAmount } from '../../../utils/format'
import { AGENCY_STATUS, AGENCY_TYPE } from '../../../utils/labels'
import { useListParams } from '../../../utils/useListParams'
import { AgencyTable } from '../../agency/AgencyTable'
import { CreateAgencyDialog } from '../../agency/CreateAgencyDialog'

export function NetworkPage() {
  const admin = useSession()?.user.role === 'ADMIN'
  const list = useListParams('code,asc')
  const [creating, setCreating] = useState(false)
  const position = useUvPosition()
  const { data, error, isLoading } = useAgencies({
    type: (list.get('type') || undefined) as AgencyType | undefined,
    status: (list.get('status') || undefined) as AgencyStatus | undefined,
    country: list.get('country') || undefined,
    page: list.page,
    size: 20,
    sort: [list.sort],
  })
  const p = position.data

  return (
    <Page>
      <PageHead
        title="Agences et UV"
        meta="1 UV = 1 FCFA. IFRIK vend les UV aux super partenaires, qui les donnent à leurs agents."
        actions={
          admin && (
            <Button variant="gold" icon="plus" onClick={() => setCreating(true)}>
              Nouveau super partenaire
            </Button>
          )
        }
      />

      {position.error && (
        <Notice tone="red" live title="Position UV indisponible">
          {errorMessage(position.error)}
        </Notice>
      )}
      {p && (
        <CounterLine
          label="Position des UV"
          counters={[
            { label: 'UV en circulation', value: formatAmount(p.inCirculationXaf), unit: 'UV', note: 'Dus par IFRIK' },
            { label: 'Chez les agences', value: formatAmount(p.agenciesXaf), unit: 'UV' },
            { label: 'Portefeuilles clients', value: formatAmount(p.walletsXaf), unit: 'FCFA' },
            { label: 'Commissions dues', value: formatAmount(p.commissionsXaf), unit: 'FCFA' },
            { label: 'Frais IFRIK', value: formatAmount(p.ifrikFeesXaf), unit: 'FCFA' },
            { label: 'Taxes à reverser', value: formatAmount(p.taxesXaf), unit: 'FCFA' },
          ]}
        />
      )}

      <Sheet title="Agences" hint={data ? `${data.totalElements} agence(s)` : undefined}>
        <Filters>
          <Field label="Type" small>
            {(c) => (
              <Select {...c} value={list.get('type')} onChange={(e) => list.setFilters({ type: e.target.value })}>
                <option value="">Tous</option>
                {(Object.keys(AGENCY_TYPE) as AgencyType[]).map((t) => (
                  <option key={t} value={t}>
                    {AGENCY_TYPE[t]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Statut" small>
            {(c) => (
              <Select {...c} value={list.get('status')} onChange={(e) => list.setFilters({ status: e.target.value })}>
                <option value="">Tous</option>
                {(Object.keys(AGENCY_STATUS) as AgencyStatus[]).map((s) => (
                  <option key={s} value={s}>
                    {AGENCY_STATUS[s]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Pays" small>
            {(c) => (
              <Select {...c} value={list.get('country')} onChange={(e) => list.setFilters({ country: e.target.value })}>
                <option value="">Les deux</option>
                <option value="TD">Tchad</option>
                <option value="CM">Cameroun</option>
              </Select>
            )}
          </Field>
        </Filters>

        {error && (
          <div className="sheet__body">
            <Notice tone="red" live title="Liste indisponible">
              {errorMessage(error)}
            </Notice>
          </div>
        )}
        {isLoading && <SkeletonBlock lines={5} />}
        {data && data.items.length === 0 && <Empty title="Aucune agence" icon="network" />}
        {data && data.items.length > 0 && (
          <>
            <AgencyTable items={data.items} showType linkTo={(a) => `/bo/reseau/${a.id}`} />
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

      {creating && <CreateAgencyDialog kind="superPartner" onClose={() => setCreating(false)} />}
    </Page>
  )
}
