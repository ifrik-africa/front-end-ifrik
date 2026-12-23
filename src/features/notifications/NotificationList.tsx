// Liste de notifications ; ouvrir une notification la marque comme lue
import { Link } from 'react-router'
import { useMarkRead } from '../../api/notifications'
import type { Notification } from '../../api/types'
import { useSession } from '../../auth/useSession'
import { Empty } from '../../components/feedback/Empty'
import { Icon } from '../../components/brand/Icon'
import { SkeletonBlock } from '../../components/feedback/Skeleton'
import { formatStamp } from '../../utils/format'
import { notificationText } from './notificationText'
import './NotificationList.css'

interface NotificationListProps {
  items: Notification[]
  loading?: boolean
  onOpen?: () => void
}

export function NotificationList({ items, loading, onOpen }: NotificationListProps) {
  const markRead = useMarkRead()
  const role = useSession()?.user.role

  if (loading) return <SkeletonBlock lines={3} />
  if (items.length === 0) return <Empty title="Aucune notification" icon="bell" />

  return (
    <ul className="notifs">
      {items.map((n) => {
        const t = notificationText(n, role)
        const open = () => {
          if (!n.read) markRead.mutate(n.id)
          onOpen?.()
        }
        return (
          <li key={n.id} className={n.read ? 'notif' : 'notif is-unread'} data-type={n.type}>
            <span data-icon="">
              <Icon name={t.icon} />
            </span>
            <div>
              <strong>
                {t.to ? (
                  <Link to={t.to} onClick={open}>
                    {t.title}
                  </Link>
                ) : (
                  t.title
                )}
              </strong>
              {t.text && <p>{t.text}</p>}
            </div>
            <time dateTime={n.createdAt}>{formatStamp(n.createdAt)}</time>
          </li>
        )
      })}
    </ul>
  )
}
