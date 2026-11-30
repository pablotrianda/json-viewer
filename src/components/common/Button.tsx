import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../utils/cn'

type ButtonVariant = 'primary' | 'subtle' | 'ghost' | 'danger'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  icon?: ReactNode
}

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'border border-mauve/70 bg-mauve text-crust hover:bg-mauve/90',
  subtle: 'border border-surface1/70 bg-surface0 text-text hover:bg-surface1',
  ghost: 'border border-transparent bg-transparent text-subtext hover:bg-surface0 hover:text-text',
  danger: 'border border-transparent bg-transparent text-subtext hover:bg-red/10 hover:text-red',
}

export function Button({ variant = 'subtle', icon, className, type = 'button', children, ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mauve/60 disabled:pointer-events-none disabled:opacity-40',
        VARIANTS[variant],
        className,
      )}
      {...props}
    >
      {icon}
      {children}
    </button>
  )
}
