// Toutes les notifications de l'utilisateur (client, agent, super partenaire), filtre « non lues »
import { useState } from 'react'
import { errorMessage } from '../../api/errors'
import { useMarkAllRead, useNotifications } from '../../api/notifications'
import { Button } from '../../components/actions/Button'
import { Notice } from '../../components/feedback/Notice'
import { PageHead } from '../../components/navigation/PageHead'
import { Pager } from '../../components/navigation/Pager'
import { Segmented } from '../../components/forms/Segmented'
import { Sheet } from '../../components/overlays/Sheet'
import { Page } from '../../layout/Page'
import { NotificationList } from './NotificationList'

type Filter = 'all' | 'unread'

export function NotificationsPage() {
  const [filter, setFilter] = useState<Filter>('all')
  const [page, setPage] = useState(0)
  const { data, error } = useNotifications({ unreadOnly: filter === 'unread', page, size: 20 })
  const markAll = useMarkAllRead()

  return (
    <Page narrow>
      <PageHead
        title="Notifications"
        actions={
          <Button variant="ghost" icon="check" busy={markAll.isPending} onClick={() => markAll.mutate()}>
            Tout marquer comme lu
          </Button>
        }
      />
      <Sheet
        aside={
          <Segmented
            label="Filtre"
            value={filter}
            onChange={(v) => {
              setFilter(v)
              setPage(0)
            }}
            options={[
              { value: 'all', label: 'Toutes' },
              { value: 'unread', label: 'Non lues' },
            ]}
          />
        }
      >
        {error && (
          <div className="sheet__body">
            <Notice tone="red" live title="Notifications indisponibles">
              {errorMessage(error)}
            </Notice>
          </div>
        )}
        <NotificationList items={data?.items ?? []} loading={!data && !error} />
        {data && (
          <Pager
            page={data.page}
            totalPages={data.totalPages}
            totalElements={data.totalElements}
            size={data.size}
            onPage={setPage}
          />
        )}
      </Sheet>
    </Page>
  )
}
