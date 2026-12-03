import {
  BaggageClaim,
  BookOpen,
  BriefcaseBusiness,
  Car,
  Dumbbell,
  Gift,
  HeartPulse,
  House,
  Mailbox,
  PawPrint,
  PiggyBank,
  ReceiptText,
  ShoppingCart,
  Tag,
  Ticket,
  ToolCase,
  Utensils,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'

/** Same keys the API accepts (backend/src/modules/catalog.ts). */
export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  briefcase: BriefcaseBusiness,
  car: Car,
  'heart-pulse': HeartPulse,
  'piggy-bank': PiggyBank,
  'shopping-cart': ShoppingCart,
  ticket: Ticket,
  'tool-case': ToolCase,
  utensils: Utensils,
  'paw-print': PawPrint,
  house: House,
  gift: Gift,
  dumbbell: Dumbbell,
  'book-open': BookOpen,
  'baggage-claim': BaggageClaim,
  mailbox: Mailbox,
  'receipt-text': ReceiptText,
}

type ColorTokens = { swatch: string; soft: string; text: string }

export const CATEGORY_COLORS: Record<string, ColorTokens> = {
  green: { swatch: 'bg-green-600', soft: 'bg-green-100', text: 'text-green-700' },
  blue: { swatch: 'bg-blue-600', soft: 'bg-blue-100', text: 'text-blue-700' },
  purple: { swatch: 'bg-purple-600', soft: 'bg-purple-100', text: 'text-purple-700' },
  pink: { swatch: 'bg-pink-600', soft: 'bg-pink-100', text: 'text-pink-700' },
  red: { swatch: 'bg-red-600', soft: 'bg-red-100', text: 'text-red-700' },
  orange: { swatch: 'bg-orange-600', soft: 'bg-orange-100', text: 'text-orange-700' },
  yellow: { swatch: 'bg-yellow-600', soft: 'bg-yellow-100', text: 'text-yellow-700' },
}

const NEUTRAL: ColorTokens = { swatch: 'bg-gray-500', soft: 'bg-gray-100', text: 'text-gray-600' }

export function colorTokens(color?: string | null) {
  return (color && CATEGORY_COLORS[color]) || NEUTRAL
}

type CategoryLike = { icon: string; color: string } | null | undefined

/** Rounded square with the category icon, as in the transaction lists and category cards. */
export function CategoryIconBox({ category, className }: { category: CategoryLike; className?: string }) {
  const Icon = (category && CATEGORY_ICONS[category.icon]) || Tag
  const tokens = colorTokens(category?.color)
  return (
    <span
      aria-hidden
      className={cn('inline-flex size-10 shrink-0 items-center justify-center rounded-lg', tokens.soft, tokens.text, className)}
    >
      <Icon className="size-4" />
    </span>
  )
}

/** Colored pill with the category name. */
export function CategoryBadge({ category }: { category: { title: string; color: string } | null | undefined }) {
  const tokens = colorTokens(category?.color)
  return (
    <span className={cn('inline-flex max-w-full truncate rounded-full px-3 py-1 text-sm font-medium', tokens.soft, tokens.text)}>
      {category?.title ?? 'Sem categoria'}
    </span>
  )
}
