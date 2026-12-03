import { useQuery } from '@apollo/client/react'
import { ChevronRight, CircleArrowDown, CircleArrowUp, Plus, Receipt, Tag, Wallet } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { CategoryBadge, CategoryIconBox } from '@/components/category-visuals'
import { SignedAmount } from '@/components/transaction-row'
import { TransactionDialog } from '@/components/transaction-dialog'
import { Card } from '@/components/ui/card'
import { EmptyState, LoadingBlock } from '@/components/ui/feedback'
import { DASHBOARD } from '@/graphql/operations'
import { formatCents, formatShortDate, pluralize } from '@/lib/format'

function SummaryCard({ icon, label, value }: { icon: ReactNode; label: string; value: string | null }) {
  return (
    <Card className="p-6">
      <p className="flex items-center gap-3 text-xs font-medium tracking-wide text-gray-500 uppercase [&_svg]:size-5">
        {icon}
        {label}
      </p>
      <p className="mt-3 text-[1.75rem] leading-tight font-bold text-gray-800">{value ?? '—'}</p>
    </Card>
  )
}

function SectionLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="inline-flex items-center gap-1 text-sm font-medium text-brand-base hover:text-brand-dark">
      {children}
      <ChevronRight className="size-4" />
    </Link>
  )
}

export function DashboardPage() {
  const { data, loading } = useQuery(DASHBOARD)
  const [dialogOpen, setDialogOpen] = useState(false)

  const summary = data?.summary
  const recent = data?.transactions.items ?? []
  const categories = [...(data?.categories ?? [])]
    .filter((c) => c.transactionsCount > 0)
    .sort((a, b) => b.transactionsCount - a.transactionsCount)
    .slice(0, 5)

  return (
    <>
      <div className="grid gap-6 md:grid-cols-3">
        <SummaryCard
          icon={<Wallet className="text-purple-600" />}
          label="Saldo total"
          value={summary ? formatCents(summary.balanceInCents) : null}
        />
        <SummaryCard
          icon={<CircleArrowUp className="text-success" />}
          label="Receitas do mês"
          value={summary ? formatCents(summary.monthIncomeInCents) : null}
        />
        <SummaryCard
          icon={<CircleArrowDown className="text-danger" />}
          label="Despesas do mês"
          value={summary ? formatCents(summary.monthExpenseInCents) : null}
        />
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-3">
        <Card className="overflow-hidden lg:col-span-2">
          <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5">
            <h2 className="text-xs font-medium tracking-wide text-gray-500 uppercase">Transações recentes</h2>
            <SectionLink to="/transacoes">Ver todas</SectionLink>
          </div>

          {loading && !data ? (
            <LoadingBlock />
          ) : recent.length === 0 ? (
            <EmptyState
              icon={<Receipt />}
              title="Nenhuma transação ainda"
              description="Registre sua primeira receita ou despesa para acompanhar suas finanças."
            />
          ) : (
            <ul>
              {recent.map((transaction) => (
                <li key={transaction.id} className="flex items-center gap-4 border-b border-gray-200 px-6 py-4">
                  <CategoryIconBox category={transaction.category} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-gray-800">{transaction.description}</p>
                    <p className="text-sm text-gray-600">{formatShortDate(transaction.date)}</p>
                  </div>
                  <div className="hidden sm:block">
                    <CategoryBadge category={transaction.category} />
                  </div>
                  <div className="w-36 text-right">
                    <SignedAmount transaction={transaction} withIcon />
                  </div>
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            onClick={() => setDialogOpen(true)}
            className="flex w-full items-center justify-center gap-2 py-5 text-sm font-medium text-brand-base hover:bg-gray-50"
          >
            <Plus className="size-4" />
            Nova transação
          </button>
        </Card>

        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5">
            <h2 className="text-xs font-medium tracking-wide text-gray-500 uppercase">Categorias</h2>
            <SectionLink to="/categorias">Gerenciar</SectionLink>
          </div>
          {loading && !data ? (
            <LoadingBlock />
          ) : categories.length === 0 ? (
            <EmptyState icon={<Tag />} title="Sem categorias em uso" description="As categorias com transações aparecem aqui." />
          ) : (
            <ul className="flex flex-col gap-5 px-6 py-6">
              {categories.map((category) => (
                <li key={category.id} className="flex items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <CategoryBadge category={category} />
                  </div>
                  <span className="text-sm whitespace-nowrap text-gray-600">
                    {pluralize(category.transactionsCount, 'item', 'itens')}
                  </span>
                  <span className="w-24 text-right text-sm font-semibold whitespace-nowrap text-gray-800">
                    {formatCents(category.totalAmountInCents)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <TransactionDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </>
  )
}
