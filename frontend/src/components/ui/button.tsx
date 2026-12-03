import { LoaderCircle } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

type Variant = 'primary' | 'outline' | 'ghost' | 'link'
type Size = 'md' | 'sm' | 'icon'

const variants: Record<Variant, string> = {
  primary: 'bg-brand-base text-white hover:bg-brand-dark disabled:bg-brand-base/60',
  outline: 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-100',
  ghost: 'text-gray-700 hover:bg-gray-100',
  link: 'text-brand-base hover:text-brand-dark hover:underline',
}

const sizes: Record<Size, string> = {
  md: 'h-12 px-4 text-base',
  sm: 'h-9 px-3 text-sm',
  icon: 'size-8',
}

type ButtonProps = ComponentProps<'button'> & {
  variant?: Variant
  size?: Size
  loading?: boolean
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-base',
        'disabled:cursor-not-allowed disabled:opacity-70',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : null}
      {children}
    </button>
  )
}

type IconButtonProps = ComponentProps<'button'> & { tone?: 'default' | 'danger'; label: string }

/** Small square button employed for edit/delete actions. */
export function IconButton({ tone = 'default', label, className, children, ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-gray-300 bg-white transition-colors',
        'disabled:cursor-not-allowed disabled:opacity-50',
        tone === 'danger' ? 'text-danger hover:bg-red-50' : 'text-gray-700 hover:bg-gray-100',
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}
