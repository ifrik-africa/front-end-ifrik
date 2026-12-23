// Cloche des notifications : compteur non lu et dernières notifications
import { Link } from 'react-router'
import { useMarkAllRead, useNotifications, useUnreadCount } from '../api/notifications'
import { Icon } from '../components/brand/Icon'
import { Popover } from '../components/overlays/Popover'
import { NotificationList } from '../features/notifications/NotificationList'

function Recent({ close, to }: { close: () => void; to: string }) {
  const { data } = useNotifications({ page: 0, size: 5 })
  const markAll = useMarkAllRead()
  return (
    <>
      <header className="sheet__head">
        <h2>Notifications</h2>
        <button type="button" className="copy" onClick={() => markAll.mutate()} disabled={markAll.isPending}>
          <Icon name="check" />
          Tout marquer lu
        </button>
      </header>
      <NotificationList items={data?.items ?? []} loading={!data} onOpen={close} />
      <footer className="sheet__foot">
        <Link to={to} onClick={close}>
          Toutes les notifications
        </Link>
      </footer>
    </>
  )
}

/** to : page de toutes les notifications de l'espace courant */
export function NotificationBell({ to = '/notifications' }: { to?: string }) {
  const { data: unread = 0 } = useUnreadCount()
  return (
    <Popover
      label="Notifications"
      trigger={({ open, toggle }) => (
        <button
          type="button"
          className="iconbtn"
          onClick={toggle}
          aria-expanded={open}
          aria-label={unread > 0 ? `Notifications, ${unread} non lues` : 'Notifications'}
        >
          <Icon name="bell" />
          {unread > 0 && <span className="iconbtn__dot">{unread > 99 ? '99+' : unread}</span>}
        </button>
      )}
    >
      {(close) => <Recent close={close} to={to} />}
    </Popover>
  )
}
