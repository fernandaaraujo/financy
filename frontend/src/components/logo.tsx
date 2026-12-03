import { cn } from '@/lib/utils'

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-brand-base', className)}>
      <svg viewBox="0 0 32 32" fill="none" aria-hidden className="size-[1.6em]">
        <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="4" />
        <circle cx="21" cy="21" r="7" stroke="currentColor" strokeWidth="4" />
        <path d="M11 8v6M21 18v6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <span className="font-black tracking-wider uppercase">Financy</span>
    </span>
  )
}
