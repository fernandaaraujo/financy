import { useMutation, useQuery } from '@apollo/client/react'
import { zodResolver } from '@hookform/resolvers/zod'
import { CircleArrowDown, CircleArrowUp } from 'lucide-react'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { z } from 'zod'
import {
  CATEGORIES,
  CREATE_TRANSACTION,
  DATA_QUERIES,
  UPDATE_TRANSACTION,
  type Transaction,
} from '@/graphql/operations'
import { getErrorMessage } from '@/lib/apollo'
import {
  centsToInputValue,
  maskCurrencyInput,
  parseCurrencyToCents,
  todayInputValue,
  toDateInputValue,
} from '@/lib/format'
import { cn } from '@/lib/utils'
import { Button } from './ui/button'
import { Dialog } from './ui/dialog'
import { FieldError, Input, Label, Select } from './ui/field'

const schema = z.object({
  type: z.enum(['EXPENSE', 'INCOME']),
  description: z.string().trim().min(1, 'Informe a descrição.').max(120, 'Descrição muito longa.'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Selecione a data.'),
  amount: z.string().refine((value) => parseCurrencyToCents(value) > 0, 'Informe um valor maior que zero.'),
  categoryId: z.string().min(1, 'Selecione uma categoria.'),
})

type FormValues = z.infer<typeof schema>

type TransactionDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** When present, the dialog edits this transaction. */
  transaction?: Transaction | null
}

function defaults(transaction?: Transaction | null): FormValues {
  return transaction
    ? {
        type: transaction.type,
        description: transaction.description,
        date: toDateInputValue(transaction.date),
        amount: centsToInputValue(transaction.amountInCents),
        categoryId: transaction.category?.id ?? '',
      }
    : { type: 'EXPENSE', description: '', date: todayInputValue(), amount: '', categoryId: '' }
}

export function TransactionDialog({ open, onOpenChange, transaction }: TransactionDialogProps) {
  const isEditing = Boolean(transaction)
  const { data: categoriesData, loading: loadingCategories } = useQuery(CATEGORIES, { skip: !open })
  const categories = categoriesData?.categories ?? []

  const [createTransaction] = useMutation(CREATE_TRANSACTION, { refetchQueries: DATA_QUERIES })
  const [updateTransaction] = useMutation(UPDATE_TRANSACTION, { refetchQueries: DATA_QUERIES })

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: defaults(transaction) })

  useEffect(() => {
    if (open) reset(defaults(transaction))
  }, [open, transaction, reset])

  async function onSubmit(values: FormValues) {
    const input = {
      type: values.type,
      description: values.description.trim(),
      date: values.date,
      amountInCents: parseCurrencyToCents(values.amount),
      categoryId: values.categoryId,
    }
    try {
      if (transaction) {
        await updateTransaction({ variables: { id: transaction.id, input } })
        toast.success('Transação atualizada.')
      } else {
        await createTransaction({ variables: { input } })
        toast.success('Transação criada.')
      }
      onOpenChange(false)
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={isEditing ? 'Editar transação' : 'Nova transação'}
      description="Registre sua despesa ou receita"
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <Controller
          control={control}
          name="type"
          render={({ field }) => (
            <div role="radiogroup" aria-label="Tipo" className="grid grid-cols-2 gap-2 rounded-xl border border-gray-200 p-2">
              <button
                type="button"
                role="radio"
                aria-checked={field.value === 'EXPENSE'}
                onClick={() => field.onChange('EXPENSE')}
                className={cn(
                  'flex h-11 items-center justify-center gap-2 rounded-lg border text-base transition-colors',
                  field.value === 'EXPENSE'
                    ? 'border-danger bg-white font-medium text-gray-800'
                    : 'border-transparent text-gray-600 hover:bg-gray-50'
                )}
              >
                <CircleArrowDown className={cn('size-4', field.value === 'EXPENSE' ? 'text-danger' : 'text-gray-400')} />
                Despesa
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={field.value === 'INCOME'}
                onClick={() => field.onChange('INCOME')}
                className={cn(
                  'flex h-11 items-center justify-center gap-2 rounded-lg border text-base transition-colors',
                  field.value === 'INCOME'
                    ? 'border-success bg-white font-medium text-gray-800'
                    : 'border-transparent text-gray-600 hover:bg-gray-50'
                )}
              >
                <CircleArrowUp className={cn('size-4', field.value === 'INCOME' ? 'text-success' : 'text-gray-400')} />
                Receita
              </button>
            </div>
          )}
        />

        <div className="flex flex-col gap-2">
          <Label htmlFor="tx-description">Descrição</Label>
          <Input
            id="tx-description"
            placeholder="Ex. Almoço no restaurante"
            aria-invalid={Boolean(errors.description)}
            {...register('description')}
          />
          <FieldError message={errors.description?.message} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="tx-date">Data</Label>
            <Input id="tx-date" type="date" aria-invalid={Boolean(errors.date)} {...register('date')} />
            <FieldError message={errors.date?.message} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="tx-amount">Valor</Label>
            <Controller
              control={control}
              name="amount"
              render={({ field }) => (
                <Input
                  id="tx-amount"
                  prefix="R$"
                  inputMode="numeric"
                  placeholder="0,00"
                  aria-invalid={Boolean(errors.amount)}
                  value={field.value}
                  onChange={(event) => field.onChange(maskCurrencyInput(event.target.value))}
                  onBlur={field.onBlur}
                  ref={field.ref}
                />
              )}
            />
            <FieldError message={errors.amount?.message} />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="tx-category">Categoria</Label>
          <Select
            id="tx-category"
            disabled={loadingCategories && categories.length === 0}
            aria-invalid={Boolean(errors.categoryId)}
            {...register('categoryId')}
          >
            <option value="">Selecione</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.title}
              </option>
            ))}
          </Select>
          <FieldError message={errors.categoryId?.message} />
          {!loadingCategories && categories.length === 0 ? (
            <p className="text-xs text-gray-500">
              Você ainda não tem categorias.{' '}
              <Link to="/categorias" onClick={() => onOpenChange(false)} className="font-medium text-brand-base hover:underline">
                Criar uma categoria
              </Link>
            </p>
          ) : null}
        </div>

        <Button type="submit" loading={isSubmitting} className="mt-2 w-full">
          Salvar
        </Button>
      </form>
    </Dialog>
  )
}
