// Mes transferts : en cours ou terminés
import { errorMessage } from '../../api/errors'
import { useMyTransfers } from '../../api/transfers'
import type { TransferStatus } from '../../api/types'
import { ButtonLink } from '../../components/actions/Button'
import { Empty } from '../../components/feedback/Empty'
import { Notice } from '../../components/feedback/Notice'
import { PageHead } from '../../components/navigation/PageHead'
import { Pager } from '../../components/navigation/Pager'
import { Segmented } from '../../components/forms/Segmented'
import { Sheet } from '../../components/overlays/Sheet'
import { SkeletonBlock } from '../../components/feedback/Skeleton'
import { Page } from '../../layout/Page'
import { useListParams } from '../../utils/useListParams'
import { TransferList } from './list/TransferList'

type Filter = 'all' | 'open' | 'done'

const OPEN: TransferStatus[] = ['PENDING_DEPOSIT', 'PROOF_SUBMITTED', 'DEPOSIT_TO_COMPLETE', 'DEPOSIT_CONFIRMED', 'PROCESSING']
const DONE: TransferStatus[] = ['PAID', 'CANCELLED', 'REJECTED']

export function TransfersPage() {
  const list = useListParams('createdAt,desc')
  const filter = (list.get('vue') || 'all') as Filter
  const { data, error, isLoading } = useMyTransfers({
    status: filter === 'open' ? OPEN : filter === 'done' ? DONE : undefined,
    page: list.page,
    size: 20,
    sort: [list.sort],
  })

  return (
    <Page narrow>
      <PageHead
        title="Mes transferts"
        actions={
          <ButtonLink to="/envoyer" variant="primary" icon="plus">
            Nouveau transfert
          </ButtonLink>
        }
      />
      <Sheet
        aside={
          <Segmented
            label="Filtre"
            value={filter}
            onChange={(v) => list.setFilters({ vue: v === 'all' ? undefined : v })}
            options={[
              { value: 'all', label: 'Tous' },
              { value: 'open', label: 'En cours' },
              { value: 'done', label: 'Terminés' },
            ]}
          />
        }
      >
        {error && (
          <div className="sheet__body">
            <Notice tone="red" live title="Liste indisponible">
              {errorMessage(error)}
            </Notice>
          </div>
        )}
        {isLoading && <SkeletonBlock lines={5} />}
        {data && data.items.length === 0 && (
          <Empty
            title="Aucun transfert"
            icon="transfer"
            action={
              <ButtonLink to="/envoyer" variant="ghost">
                Envoyer de l'argent
              </ButtonLink>
            }
          />
        )}
        {data && data.items.length > 0 && (
          <>
            <TransferList items={data.items} />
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
