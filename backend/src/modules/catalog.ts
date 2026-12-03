/** Icons offered in the "Nova categoria" dialog (same keys employed by the front-end). */
export const CATEGORY_ICONS = [
  'briefcase',
  'car',
  'heart-pulse',
  'piggy-bank',
  'shopping-cart',
  'ticket',
  'tool-case',
  'utensils',
  'paw-print',
  'house',
  'gift',
  'dumbbell',
  'book-open',
  'baggage-claim',
  'mailbox',
  'receipt-text',
] as const

/** Colors offered in the "Nova categoria" dialog. */
export const CATEGORY_COLORS = ['green', 'blue', 'purple', 'pink', 'red', 'orange', 'yellow'] as const

export const TRANSACTION_TYPES = ['INCOME', 'EXPENSE'] as const
export type TransactionType = (typeof TRANSACTION_TYPES)[number]
