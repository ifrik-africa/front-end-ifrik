// File des dépôts à vérifier : justificatifs soumis, du plus ancien au plus récent
import { useBoTransfers } from '../../../api/boTransfers'
import { errorMessage } from '../../../api/errors'
import { CountBadge, Sheet } from '../../../components/overlays/Sheet'
import { Empty } from '../../../components/feedback/Empty'
import { Notice } from '../../../components/feedback/Notice'
import { PageHead } from '../../../components/navigation/PageHead'
import { Pager } from '../../../components/navigation/Pager'
import { SkeletonBlock } from '../../../components/feedback/Skeleton'
import { Page } from '../../../layout/Page'
import { useListParams } from '../../../utils/useListParams'
import { TransferRegister } from './TransferRegister'

const SIZE = 20

export function DepositsPage() {
  const list = useListParams('updatedAt,asc')
  const { data, error, isLoading } = useBoTransfers({
    status: ['PROOF_SUBMITTED'],
    page: list.page,
    size: SIZE,
    sort: [list.sort],
  })

  return (
    <Page>
      <PageHead
        title="Dépôts à vérifier"
        meta="Justificatifs envoyés par les clients. Au-delà de 24 h, la ligne passe en retard."
      />
      <Sheet
        title="File d'attente"
        hint="Du plus ancien au plus récent"
        aside={data && data.totalElements > 0 ? <CountBadge>{data.totalElements}</CountBadge> : undefined}
      >
        {error && (
          <div className="sheet__body">
            <Notice tone="red" live title="File indisponible">
              {errorMessage(error)}
            </Notice>
          </div>
        )}
        {isLoading && <SkeletonBlock lines={5} />}
        {data && data.items.length === 0 && (
          <Empty title="Aucun dépôt en attente" icon="check">
            Tous les justificatifs ont été traités.
          </Empty>
        )}
        {data && data.items.length > 0 && (
          <>
            <TransferRegister items={data.items} sort={list.sort} onSort={list.setSort} queue />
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
