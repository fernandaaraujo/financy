import { useApolloClient, useMutation, useQuery } from '@apollo/client/react'
import { zodResolver } from '@hookform/resolvers/zod'
import { LogOut, Mail, UserRound } from 'lucide-react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { LoadingBlock } from '@/components/ui/feedback'
import { FieldError, FieldHint, Input, Label } from '@/components/ui/field'
import { ME, UPDATE_PROFILE } from '@/graphql/operations'
import { getErrorMessage } from '@/lib/apollo'
import { authStore } from '@/lib/auth-store'
import { initials } from '@/lib/format'

const schema = z.object({ name: z.string().trim().min(2, 'Informe seu nome completo.') })
type FormValues = z.infer<typeof schema>

export function ProfilePage() {
  const client = useApolloClient()
  const navigate = useNavigate()
  const { data, loading } = useQuery(ME)
  const [updateProfile] = useMutation(UPDATE_PROFILE)
  const user = data?.me

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { name: '' } })

  useEffect(() => {
    if (user) reset({ name: user.name })
  }, [user, reset])

  async function onSubmit(values: FormValues) {
    try {
      await updateProfile({ variables: { input: { name: values.name.trim() } } })
      toast.success('Perfil atualizado.')
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  async function handleLogout() {
    authStore.clear()
    await client.clearStore()
    navigate('/', { replace: true })
  }

  if (loading && !user) return <LoadingBlock />

  return (
    <Card className="mx-auto w-full max-w-md p-8">
      <div className="flex flex-col items-center border-b border-gray-200 pb-8 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-gray-300 text-xl font-medium text-gray-800">
          {user ? initials(user.name) : ''}
        </span>
        <h1 className="mt-4 text-xl font-bold text-gray-800">{user?.name}</h1>
        <p className="mt-1 text-gray-600">{user?.email}</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="profile-name">Nome completo</Label>
          <Input id="profile-name" icon={<UserRound />} aria-invalid={Boolean(errors.name)} {...register('name')} />
          <FieldError message={errors.name?.message} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="profile-email">E-mail</Label>
          <Input id="profile-email" icon={<Mail />} value={user?.email ?? ''} disabled readOnly />
          <FieldHint>O e-mail não pode ser alterado</FieldHint>
        </div>
        <Button type="submit" loading={isSubmitting} disabled={!isDirty} className="mt-2 w-full">
          Salvar alterações
        </Button>
        <Button variant="outline" onClick={handleLogout} className="w-full">
          <LogOut className="size-4 text-danger" />
          Sair da conta
        </Button>
      </form>
    </Card>
  )
}
