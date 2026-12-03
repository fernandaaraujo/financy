import { useMutation } from '@apollo/client/react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { CREATE_CATEGORY, DATA_QUERIES, UPDATE_CATEGORY, type Category } from '@/graphql/operations'
import { getErrorMessage } from '@/lib/apollo'
import { cn } from '@/lib/utils'
import { CATEGORY_COLORS, CATEGORY_ICONS } from './category-visuals'
import { Button } from './ui/button'
import { Dialog } from './ui/dialog'
import { FieldError, FieldHint, Input, Label } from './ui/field'

const iconKeys = Object.keys(CATEGORY_ICONS)
const colorKeys = Object.keys(CATEGORY_COLORS)

const schema = z.object({
  title: z.string().trim().min(1, 'Informe o título.').max(40, 'Título muito longo.'),
  description: z.string().trim().max(120, 'Descrição muito longa.'),
  icon: z.string().refine((value) => iconKeys.includes(value), 'Selecione um ícone.'),
  color: z.string().refine((value) => colorKeys.includes(value), 'Selecione uma cor.'),
})

type FormValues = z.infer<typeof schema>

type CategoryDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The dialog edits this category, when present. */
  category?: Category | null
}

function defaults(category?: Category | null): FormValues {
  return {
    title: category?.title ?? '',
    description: category?.description ?? '',
    icon: category?.icon ?? 'briefcase',
    color: category?.color ?? 'green',
  }
}

export function CategoryDialog({ open, onOpenChange, category }: CategoryDialogProps) {
  const isEditing = Boolean(category)
  const [createCategory] = useMutation(CREATE_CATEGORY, { refetchQueries: DATA_QUERIES })
  const [updateCategory] = useMutation(UPDATE_CATEGORY, { refetchQueries: DATA_QUERIES })

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: defaults(category) })

  useEffect(() => {
    if (open) reset(defaults(category))
  }, [open, category, reset])

  async function onSubmit(values: FormValues) {
    const input = {
      title: values.title.trim(),
      description: values.description.trim() || null,
      icon: values.icon,
      color: values.color,
    }
    try {
      if (category) {
        await updateCategory({ variables: { id: category.id, input } })
        toast.success('Categoria atualizada.')
      } else {
        await createCategory({ variables: { input } })
        toast.success('Categoria criada.')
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
      title={isEditing ? 'Editar categoria' : 'Nova categoria'}
      description="Organize suas transações com categorias"
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="cat-title">Título</Label>
          <Input id="cat-title" placeholder="Ex. Alimentação" aria-invalid={Boolean(errors.title)} {...register('title')} />
          <FieldError message={errors.title?.message} />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="cat-description">Descrição</Label>
          <Input id="cat-description" placeholder="Descrição da categoria" {...register('description')} />
          {errors.description ? <FieldError message={errors.description.message} /> : <FieldHint>Opcional</FieldHint>}
        </div>

        <Controller
          control={control}
          name="icon"
          render={({ field }) => (
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 text-sm font-medium text-gray-700">Ícone</legend>
              <div className="grid grid-cols-8 gap-2">
                {iconKeys.map((key) => {
                  const Icon = CATEGORY_ICONS[key]!
                  const selected = field.value === key
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-label={key}
                      aria-pressed={selected}
                      onClick={() => field.onChange(key)}
                      className={cn(
                        'flex aspect-square items-center justify-center rounded-lg border text-gray-600 transition-colors',
                        selected ? 'border-brand-base bg-brand-light text-brand-base' : 'border-gray-300 hover:bg-gray-50'
                      )}
                    >
                      <Icon className="size-4" />
                    </button>
                  )
                })}
              </div>
              <FieldError message={errors.icon?.message} />
            </fieldset>
          )}
        />

        <Controller
          control={control}
          name="color"
          render={({ field }) => (
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 text-sm font-medium text-gray-700">Cor</legend>
              <div className="grid grid-cols-7 gap-2">
                {colorKeys.map((key) => {
                  const selected = field.value === key
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-label={key}
                      aria-pressed={selected}
                      onClick={() => field.onChange(key)}
                      className={cn(
                        'h-8 rounded-lg border p-1 transition-colors',
                        selected ? 'border-gray-800' : 'border-gray-300 hover:border-gray-400'
                      )}
                    >
                      <span className={cn('block size-full rounded-md', CATEGORY_COLORS[key]!.swatch)} />
                    </button>
                  )
                })}
              </div>
              <FieldError message={errors.color?.message} />
            </fieldset>
          )}
        />

        <Button type="submit" loading={isSubmitting} className="mt-2 w-full">
          Salvar
        </Button>
      </form>
    </Dialog>
  )
}
