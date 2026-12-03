import { useMutation, useQuery } from '@apollo/client/react'
import { ChevronLeft, ChevronRight, Plus, Receipt, Search, SquarePen, Trash } from 'lucide-react'
import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { CategoryBadge, CategoryIconBox } from '@/components/category-visuals'
import { PageHeader } from '@/components/page-header'
import { SignedAmount, TypeLabel } from '@/components/transaction-row'
import { TransactionDialog } from '@/components/transaction-dialog'
import { Button, IconButton } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EmptyState, LoadingBlock } from '@/components/ui/feedback'
import { Input, Label, Select } from '@/components/ui/field'
import {
  CATEGORIES,
  DATA_QUERIES,
  DELETE_TRANSACTION,
  TRANSACTIONS,
  type Transaction,
  type TransactionType,
} from '@/graphql/operations'
import { getErrorMessage } from '@/lib/apollo'
import { formatShortDate, recentMonths } from '@/lib/format'
import { cn } from '@/lib/utils'

const PER_PAGE = 10

export function TransactionsPage() {
  const months = useMemo(() => recentMonths(12), [])
  const [search, setSearch] = useState('')
  const [type, setType] = useState<'' | TransactionType>('')
  const [categoryId, setCategoryId] = useState('')
  const [period, setPeriod] = useState(months[0]?.value ?? '')
  const [page, setPage] = useState(1)
  const deferredSearch = useDeferredValue(search.trim())

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Transaction | null>(null)

  const selectedMonth = months.find((m) => m.value === period)
  const filter = {
    search: deferredSearch || null,
    type: type || null,
    categoryId: categoryId || null,
    month: selectedMonth?.month ?? null,
    year: selectedMonth?.year ?? null,
  }

  useEffect(() => {
    setPage(1)
  }, [deferredSearch, type, categoryId, period])

  const { data, loading } = useQuery(TRANSACTIONS, { variables: { filter, page, perPage: PER_PAGE } })
  const { data: categoriesData } = useQuery(CATEGORIES)
  const [deleteTransaction, { loading: deleting }] = useMutation(DELETE_TRANSACTION, { refetchQueries: DATA_QUERIES })

  const result = data?.transactions
  const items = result?.items ?? []
  const total = result?.total ?? 0
  const totalPages = result?.totalPages ?? 1
  const from = total === 0 ? 0 : (page - 1) * PER_PAGE + 1
  const to = Math.min(page * PER_PAGE, total)

  function openCreate() {
    setEditing(null)
    setDialogOpen(true)
  }

  function openEdit(transaction: Transaction) {
    setEditing(transaction)
    setDialogOpen(true)
  }

  async function handleDelete(transaction: Transaction) {
    if (!window.confirm(`Excluir a transação "${transaction.description}"?`)) return
    try {
      await deleteTransaction({ variables: { id: transaction.id } })
      toast.success('Transação excluída.')
      if (items.length === 1 && page > 1) setPage(page - 1)
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <>
      <PageHeader
        title="Transações"
        description="Gerencie todas as suas transações financeiras"
        action={
          <Button size="sm" onClick={openCreate}>
            <Plus className="size-4" />
            Nova transação
          </Button>
        }
      />

      <Card className="mb-6 grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="filter-search">Buscar</Label>
          <Input
            id="filter-search"
            placeholder="Buscar por descrição"
            icon={<Search />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="filter-type">Tipo</Label>
          <Select id="filter-type" value={type} onChange={(e) => setType(e.target.value as '' | TransactionType)}>
            <option value="">Todos</option>
            <option value="INCOME">Entrada</option>
            <option value="EXPENSE">Saída</option>
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="filter-category">Categoria</Label>
          <Select id="filter-category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">Todas</option>
            {categoriesData?.categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.title}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="filter-period">Período</Label>
          <Select id="filter-period" value={period} onChange={(e) => setPeriod(e.target.value)}>
            <option value="">Todos os períodos</option>
            {months.map((month) => (
              <option key={month.value} value={month.value}>
                {month.label}
              </option>
            ))}
          </Select>
        </div>
      </Card>

      <Card className="overflow-hidden">
        {loading && !data ? (
          <LoadingBlock />
        ) : items.length === 0 ? (
          <EmptyState
            icon={<Receipt />}
            title="Nenhuma transação encontrada"
            description="Ajuste os filtros ou crie uma nova transação."
            action={
              <Button size="sm" variant="outline" onClick={openCreate}>
                <Plus className="size-4" />
                Nova transação
              </Button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-gray-200 text-xs font-medium tracking-wide text-gray-500 uppercase">
                  <th className="px-6 py-5 font-medium">Descrição</th>
                  <th className="px-4 py-5 text-center font-medium">Data</th>
                  <th className="px-4 py-5 text-center font-medium">Categoria</th>
                  <th className="px-4 py-5 text-center font-medium">Tipo</th>
                  <th className="px-4 py-5 text-right font-medium">Valor</th>
                  <th className="px-6 py-5 text-right font-medium">Ações</th>
                </tr>
              </thead>
              <tbody className={cn(loading && 'opacity-60')}>
                {items.map((transaction) => (
                  <tr key={transaction.id} className="border-b border-gray-200 last:border-b-0">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <CategoryIconBox category={transaction.category} />
                        <span className="font-medium text-gray-800">{transaction.description}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center text-sm text-gray-600">{formatShortDate(transaction.date)}</td>
                    <td className="px-4 py-4 text-center">
                      <CategoryBadge category={transaction.category} />
                    </td>
                    <td className="px-4 py-4 text-center">
                      <TypeLabel type={transaction.type} />
                    </td>
                    <td className="px-4 py-4 text-right">
                      <SignedAmount transaction={transaction} />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <IconButton
                          tone="danger"
                          label={`Excluir ${transaction.description}`}
                          disabled={deleting}
                          onClick={() => handleDelete(transaction)}
                        >
                          <Trash className="size-4" />
                        </IconButton>
                        <IconButton label={`Editar ${transaction.description}`} onClick={() => openEdit(transaction)}>
                          <SquarePen className="size-4" />
                        </IconButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {total > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-200 px-6 py-4 text-sm text-gray-600">
            <span>
              {from} a {to} | {total} {total === 1 ? 'resultado' : 'resultados'}
            </span>
            <nav aria-label="Paginação" className="flex items-center gap-2">
              <IconButton label="Página anterior" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                <ChevronLeft className="size-4" />
              </IconButton>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-current={n === page ? 'page' : undefined}
                  onClick={() => setPage(n)}
                  className={cn(
                    'size-8 rounded-lg border text-sm font-medium',
                    n === page
                      ? 'border-brand-base bg-brand-base text-white'
                      : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-100'
                  )}
                >
                  {n}
                </button>
              ))}
              <IconButton label="Próxima página" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
                <ChevronRight className="size-4" />
              </IconButton>
            </nav>
          </div>
        ) : null}
      </Card>

      <TransactionDialog open={dialogOpen} onOpenChange={setDialogOpen} transaction={editing} />
    </>
  )
}
