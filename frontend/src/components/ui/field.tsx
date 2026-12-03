import { ChevronDown } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function Label({ className, ...props }: ComponentProps<'label'>) {
  return <label className={cn('text-sm font-medium text-gray-700', className)} {...props} />
}

export function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return (
    <p role="alert" className="text-xs text-danger">
      {message}
    </p>
  )
}

export function FieldHint({ children }: { children: ReactNode }) {
  return <p className="text-xs text-gray-500">{children}</p>
}

const fieldBase =
  'h-12 w-full rounded-lg border border-gray-300 bg-white text-base text-gray-800 placeholder:text-gray-400 ' +
  'outline-none transition-colors focus:border-brand-base focus:ring-2 focus:ring-brand-base/15 ' +
  'disabled:bg-gray-50 disabled:text-gray-500 aria-invalid:border-danger'

type InputProps = ComponentProps<'input'> & {
  icon?: ReactNode
  prefix?: string
  rightSlot?: ReactNode
}

export function Input({ icon, prefix, rightSlot, className, ...props }: InputProps) {
  return (
    <div className="relative flex items-center">
      {icon ? (
        <span className="pointer-events-none absolute left-3 text-gray-500 [&_svg]:size-4">{icon}</span>
      ) : null}
      {prefix ? <span className="pointer-events-none absolute left-3 text-sm text-gray-600">{prefix}</span> : null}
      <input
        className={cn(fieldBase, 'px-3', (icon || prefix) && 'pl-9', rightSlot && 'pr-10', className)}
        {...props}
      />
      {rightSlot ? <span className="absolute right-3 flex items-center">{rightSlot}</span> : null}
    </div>
  )
}

export function Select({ className, children, ...props }: ComponentProps<'select'>) {
  return (
    <div className="relative">
      <select className={cn(fieldBase, 'appearance-none pr-10 pl-3', className)} {...props}>
        {children}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-gray-500"
      />
    </div>
  )
}
