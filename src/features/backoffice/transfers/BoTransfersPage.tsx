// Liste de tous les transferts (opérateur et admin)
import { useBoTransfers } from '../../../api/boTransfers'
import { errorMessage } from '../../../api/errors'
import type { TransferStatus } from '../../../api/types'
import { Empty } from '../../../components/feedback/Empty'
import { Notice } from '../../../components/feedback/Notice'
import { PageHead } from '../../../components/navigation/PageHead'
import { Pager } from '../../../components/navigation/Pager'
import { Sheet } from '../../../components/overlays/Sheet'
import { SkeletonBlock } from '../../../components/feedback/Skeleton'
import { Page } from '../../../layout/Page'
import { searchText } from '../../../utils/format'
import { useListParams } from '../../../utils/useListParams'
import { TransferFilters } from './TransferFilters'
import { TransferRegister } from './TransferRegister'

const SIZE = 20

export function BoTransfersPage() {
  const list = useListParams('createdAt,desc')
  const status = list.get('status') as TransferStatus | ''
  const query = {
    page: list.page,
    size: SIZE,
    sort: [list.sort],
    q: searchText(list.get('q')) || undefined,
    status: status ? [status] : undefined,
    originCountry: list.get('originCountry') || undefined,
    from: list.get('from') || undefined,
    to: list.get('to') || undefined,
  }
  const { data, error, isLoading } = useBoTransfers(query)

  return (
    <Page>
      <PageHead title="Transferts" meta={data ? `${data.totalElements} transfert(s)` : undefined} />
      <Sheet title="Registre" hint="Filtrer par référence, statut, sens ou période">
        <TransferFilters key={`${list.get('q')}|${list.get('from')}|${list.get('to')}`} list={list} />
        {error && (
          <div className="sheet__body">
            <Notice tone="red" live title="Liste indisponible">
              {errorMessage(error)}
            </Notice>
          </div>
        )}
        {isLoading && <SkeletonBlock lines={6} />}
        {data && data.items.length === 0 && (
          <Empty title="Aucun transfert" icon="search">
            Aucun transfert ne correspond à ces filtres.
          </Empty>
        )}
        {data && data.items.length > 0 && (
          <>
            <TransferRegister items={data.items} sort={list.sort} onSort={list.setSort} />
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
