import { CircleArrowDown, CircleArrowUp } from 'lucide-react'
import type { Transaction } from '@/graphql/operations'
import { formatCents } from '@/lib/format'
import { cn } from '@/lib/utils'

/** "+ R$ 4.250,00" for incomes, "- R$ 89,50" for expenses. */
export function SignedAmount({ transaction, withIcon = false }: { transaction: Transaction; withIcon?: boolean }) {
  const isIncome = transaction.type === 'INCOME'
  return (
    <span className="inline-flex items-center gap-2 font-semibold whitespace-nowrap text-gray-800">
      {isIncome ? '+' : '-'} {formatCents(transaction.amountInCents)}
      {withIcon ? (
        isIncome ? (
          <CircleArrowUp aria-label="Receita" className="size-4 text-success" />
        ) : (
          <CircleArrowDown aria-label="Despesa" className="size-4 text-danger" />
        )
      ) : null}
    </span>
  )
}

export function TypeLabel({ type }: { type: Transaction['type'] }) {
  const isIncome = type === 'INCOME'
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-sm font-medium', isIncome ? 'text-success' : 'text-danger')}>
      {isIncome ? <CircleArrowUp className="size-4" /> : <CircleArrowDown className="size-4" />}
      {isIncome ? 'Entrada' : 'Saída'}
    </span>
  )
}
