// État vide d'une liste
import type { ReactNode } from 'react'
import { Icon } from '../brand/Icon'
import type { IconName } from '../brand/icons'
import './Empty.css'

interface EmptyProps {
  title: ReactNode
  children?: ReactNode
  icon?: IconName
  action?: ReactNode
}

export function Empty({ title, children, icon = 'list', action }: EmptyProps) {
  return (
    <div className="empty">
      <Icon name={icon} />
      <strong>{title}</strong>
      {children && <p>{children}</p>}
      {action}
    </div>
  )
}
