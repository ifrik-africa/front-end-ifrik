// Boutons du thème ; ButtonLink garde le même style pour un lien de navigation
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router'
import { Icon } from '../brand/Icon'
import type { IconName } from '../brand/icons'
import './Button.css'

type Variant = 'default' | 'primary' | 'gold' | 'ghost' | 'danger' | 'icon'
type Size = 'md' | 'sm' | 'block'

interface Look {
  variant?: Variant
  size?: Size
  icon?: IconName
  busy?: boolean
  children?: ReactNode
}

function classes({ variant = 'default', size = 'md', busy }: Look, extra?: string) {
  return ['btn', variant !== 'default' && `btn--${variant}`, size !== 'md' && `btn--${size}`, busy && 'is-busy', extra]
    .filter(Boolean)
    .join(' ')
}

type ButtonProps = Look & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>

export function Button({ variant, size, icon, busy, children, className, type = 'button', disabled, ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={classes({ variant, size, busy }, className)}
      disabled={disabled}
      aria-busy={busy || undefined}
      {...rest}
    >
      {icon && <Icon name={icon} />}
      {children}
    </button>
  )
}

type ButtonLinkProps = Look & Omit<LinkProps, 'children'>

export function ButtonLink({ variant, size, icon, children, className, ...rest }: ButtonLinkProps) {
  return (
    <Link className={classes({ variant, size }, className)} {...rest}>
      {icon && <Icon name={icon} />}
      {children}
    </Link>
  )
}
