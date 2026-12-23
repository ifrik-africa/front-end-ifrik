// Carte des demandes d'UV reçues : filtre par statut, liste, pages (super partenaire ou back-office)
import type { UseQueryResult } from '@tanstack/react-query'
import { errorMessage } from '../../api/errors'
import type { PageResponse, UvRequest, UvRequestStatus } from '../../api/types'
import { Notice } from '../../components/feedback/Notice'
import { SkeletonBlock } from '../../components/feedback/Skeleton'
import { Tabs } from '../../components/navigation/Tabs'
import { Sheet } from '../../components/overlays/Sheet'
import { UvRequestsTable, type Decision } from './UvRequestsTable'

export type RequestFilter = UvRequestStatus | 'ALL'

interface UvRequestsSheetProps {
  filter: RequestFilter
  onFilter: (f: RequestFilter) => void
  result: UseQueryResult<PageResponse<UvRequest>>
  onPage: (page: number) => void
  onDecide: (d: Decision) => void
  hint: string
}

export function UvRequestsSheet({ filter, onFilter, result, onPage, onDecide, hint }: UvRequestsSheetProps) {
  const { data, error, isLoading } = result
  return (
    <Sheet title="Demandes reçues" hint={hint}>
      <Tabs<RequestFilter>
        label="Statut des demandes"
        value={filter}
        onChange={onFilter}
        tabs={[
          { value: 'PENDING', label: 'À traiter', count: filter === 'PENDING' ? data?.totalElements : undefined },
          { value: 'APPROVED', label: 'Acceptées' },
          { value: 'REJECTED', label: 'Refusées' },
          { value: 'ALL', label: 'Toutes' },
        ]}
      />
      {error && (
        <div className="sheet__body">
          <Notice tone="red" live title="Liste indisponible">
            {errorMessage(error)}
          </Notice>
        </div>
      )}
      {isLoading && <SkeletonBlock lines={4} />}
      {data && (
        <UvRequestsTable
          data={data}
          showAgency
          onDecide={onDecide}
          onPage={onPage}
          empty={filter === 'PENDING' ? 'Aucune demande à traiter' : 'Aucune demande'}
        />
      )}
    </Sheet>
  )
}
