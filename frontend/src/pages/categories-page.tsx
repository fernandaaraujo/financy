import { useMutation, useQuery } from '@apollo/client/react'
import { ArrowUpDown, Plus, SquarePen, Tag, Trash } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { CategoryDialog } from '@/components/category-dialog'
import { CATEGORY_ICONS, CategoryBadge, CategoryIconBox, colorTokens } from '@/components/category-visuals'
import { PageHeader } from '@/components/page-header'
import { Button, IconButton } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EmptyState, LoadingBlock } from '@/components/ui/feedback'
import { CATEGORIES_PAGE, DATA_QUERIES, DELETE_CATEGORY, type Category } from '@/graphql/operations'
import { getErrorMessage } from '@/lib/apollo'
import { pluralize } from '@/lib/format'
import { cn } from '@/lib/utils'

function StatCard({ icon, value, label }: { icon: ReactNode; value: ReactNode; label: string }) {
  return (
    <Card className="flex items-start gap-4 p-6">
      <span className="mt-1 [&_svg]:size-6">{icon}</span>
      <div className="min-w-0">
        <p className="truncate text-[1.75rem] leading-tight font-bold text-gray-800">{value}</p>
        <p className="mt-1 text-xs font-medium tracking-wide text-gray-500 uppercase">{label}</p>
      </div>
    </Card>
  )
}

export function CategoriesPage() {
  const { data, loading } = useQuery(CATEGORIES_PAGE)
  const [deleteCategory, { loading: deleting }] = useMutation(DELETE_CATEGORY, { refetchQueries: DATA_QUERIES })
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)

  const categories = data?.categories ?? []
  const stats = data?.categoriesStats
  const mostUsed = stats?.mostUsedCategory
  const MostUsedIcon = (mostUsed && CATEGORY_ICONS[mostUsed.icon]) || Tag

  function openCreate() {
    setEditing(null)
    setDialogOpen(true)
  }

  function openEdit(category: Category) {
    setEditing(category)
    setDialogOpen(true)
  }

  async function handleDelete(category: Category) {
    const warning =
      category.transactionsCount > 0
        ? `\n\nAs ${pluralize(category.transactionsCount, 'transação', 'transações')} desta categoria ficarão sem categoria.`
        : ''
    if (!window.confirm(`Excluir a categoria "${category.title}"?${warning}`)) return
    try {
      await deleteCategory({ variables: { id: category.id } })
      toast.success('Categoria excluída.')
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <>
      <PageHeader
        title="Categorias"
        description="Organize suas transações por categorias"
        action={
          <Button size="sm" onClick={openCreate}>
            <Plus className="size-4" />
            Nova categoria
          </Button>
        }
      />

      <div className="mb-6 grid gap-6 md:grid-cols-3">
        <StatCard icon={<Tag className="text-gray-700" />} value={stats?.totalCategories ?? '—'} label="Total de categorias" />
        <StatCard
          icon={<ArrowUpDown className="text-purple-600" />}
          value={stats?.totalTransactions ?? '—'}
          label="Total de transações"
        />
        <StatCard
          icon={<MostUsedIcon className={colorTokens(mostUsed?.color).text} />}
          value={mostUsed?.title ?? '—'}
          label="Categoria mais utilizada"
        />
      </div>

      {loading && !data ? (
        <LoadingBlock />
      ) : categories.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Tag />}
            title="Nenhuma categoria criada"
            description="Crie categorias para organizar suas receitas e despesas."
            action={
              <Button size="sm" variant="outline" onClick={openCreate}>
                <Plus className="size-4" />
                Nova categoria
              </Button>
            }
          />
        </Card>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <li key={category.id}>
              <Card className={cn('flex h-full flex-col p-6', deleting && 'opacity-80')}>
                <div className="flex items-start justify-between gap-2">
                  <CategoryIconBox category={category} />
                  <div className="flex gap-2">
                    <IconButton
                      tone="danger"
                      label={`Excluir ${category.title}`}
                      disabled={deleting}
                      onClick={() => handleDelete(category)}
                    >
                      <Trash className="size-4" />
                    </IconButton>
                    <IconButton label={`Editar ${category.title}`} onClick={() => openEdit(category)}>
                      <SquarePen className="size-4" />
                    </IconButton>
                  </div>
                </div>
                <h3 className="mt-5 font-semibold text-gray-800">{category.title}</h3>
                <p className="mt-1 flex-1 text-sm text-gray-600">{category.description || 'Sem descrição'}</p>
                <div className="mt-5 flex items-center justify-between gap-2">
                  <CategoryBadge category={category} />
                  <span className="text-sm whitespace-nowrap text-gray-600">
                    {pluralize(category.transactionsCount, 'item', 'itens')}
                  </span>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <CategoryDialog open={dialogOpen} onOpenChange={setDialogOpen} category={editing} />
    </>
  )
}
