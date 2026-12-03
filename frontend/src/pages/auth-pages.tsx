import { useApolloClient, useMutation } from '@apollo/client/react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, Lock, LogIn, Mail, UserRound, UserRoundPlus } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { z } from 'zod'
import { Logo } from '@/components/logo'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { FieldError, FieldHint, Input, Label } from '@/components/ui/field'
import { SIGN_IN, SIGN_UP } from '@/graphql/operations'
import { getErrorMessage } from '@/lib/apollo'
import { authStore } from '@/lib/auth-store'

function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col items-center px-4 py-12">
      <Logo className="mb-8 text-2xl" />
      <Card className="w-full max-w-md p-8">
        <div className="mb-8 text-center">
          <h1 className="text-xl font-bold text-gray-800">{title}</h1>
          <p className="mt-1 text-gray-600">{subtitle}</p>
        </div>
        {children}
      </Card>
    </div>
  )
}

function PasswordInput(props: React.ComponentProps<typeof Input>) {
  const [visible, setVisible] = useState(false)
  return (
    <Input
      {...props}
      type={visible ? 'text' : 'password'}
      icon={<Lock />}
      rightSlot={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
          className="text-gray-500 hover:text-gray-700"
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      }
    />
  )
}

function Divider() {
  return (
    <div className="my-6 flex items-center gap-3 text-sm text-gray-500">
      <span className="h-px flex-1 bg-gray-200" />
      ou
      <span className="h-px flex-1 bg-gray-200" />
    </div>
  )
}

/* --------------------------------- Login ---------------------------------- */

const loginSchema = z.object({
  email: z.email('Informe um e-mail válido.'),
  password: z.string().min(1, 'Informe sua senha.'),
  remember: z.boolean(),
})

type LoginValues = z.infer<typeof loginSchema>

export function LoginPage() {
  const client = useApolloClient()
  const [signIn] = useMutation(SIGN_IN)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '', remember: true } })

  async function onSubmit(values: LoginValues) {
    try {
      const { data } = await signIn({ variables: { input: { email: values.email, password: values.password } } })
      if (!data) return
      await client.clearStore()
      authStore.setToken(data.signIn.token, values.remember)
      toast.success(`Bem-vindo(a), ${data.signIn.user.name.split(' ')[0]}!`)
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <AuthShell title="Fazer login" subtitle="Entre na sua conta para continuar">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">E-mail</Label>
          <Input id="email" type="email" autoComplete="email" placeholder="mail@exemplo.com" icon={<Mail />} aria-invalid={Boolean(errors.email)} {...register('email')} />
          <FieldError message={errors.email?.message} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="password">Senha</Label>
          <PasswordInput id="password" autoComplete="current-password" placeholder="Digite sua senha" aria-invalid={Boolean(errors.password)} {...register('password')} />
          <FieldError message={errors.password?.message} />
        </div>
        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-gray-700">
            <input type="checkbox" className="size-4 rounded border-gray-300 accent-brand-base" {...register('remember')} />
            Lembrar-me
          </label>
          <button
            type="button"
            className="font-medium text-brand-base hover:underline"
            onClick={() => toast.info('Recuperação de senha ainda não está disponível.')}
          >
            Recuperar senha
          </button>
        </div>
        <Button type="submit" loading={isSubmitting} className="mt-2 w-full">
          Entrar
        </Button>
      </form>

      <Divider />
      <p className="mb-4 text-center text-sm text-gray-600">Ainda não tem uma conta?</p>
      <Link
        to="/cadastro"
        className="flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-gray-300 font-medium text-gray-700 hover:bg-gray-100"
      >
        <UserRoundPlus className="size-4" />
        Criar conta
      </Link>
    </AuthShell>
  )
}

/* -------------------------------- Sign up --------------------------------- */

const signUpSchema = z.object({
  name: z.string().trim().min(2, 'Informe seu nome completo.'),
  email: z.email('Informe um e-mail válido.'),
  password: z.string().min(8, 'A senha deve ter no mínimo 8 caracteres.'),
})

type SignUpValues = z.infer<typeof signUpSchema>

export function SignUpPage() {
  const client = useApolloClient()
  const navigate = useNavigate()
  const [signUp] = useMutation(SIGN_UP)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpValues>({ resolver: zodResolver(signUpSchema), defaultValues: { name: '', email: '', password: '' } })

  async function onSubmit(values: SignUpValues) {
    try {
      const { data } = await signUp({ variables: { input: values } })
      if (!data) return
      await client.clearStore()
      authStore.setToken(data.signUp.token)
      toast.success('Conta criada com sucesso!')
      navigate('/', { replace: true })
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <AuthShell title="Criar conta" subtitle="Comece a controlar suas finanças ainda hoje">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="name">Nome completo</Label>
          <Input id="name" autoComplete="name" placeholder="Seu nome completo" icon={<UserRound />} aria-invalid={Boolean(errors.name)} {...register('name')} />
          <FieldError message={errors.name?.message} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">E-mail</Label>
          <Input id="email" type="email" autoComplete="email" placeholder="mail@exemplo.com" icon={<Mail />} aria-invalid={Boolean(errors.email)} {...register('email')} />
          <FieldError message={errors.email?.message} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="password">Senha</Label>
          <PasswordInput id="password" autoComplete="new-password" placeholder="Digite sua senha" aria-invalid={Boolean(errors.password)} {...register('password')} />
          {errors.password ? <FieldError message={errors.password.message} /> : <FieldHint>A senha deve ter no mínimo 8 caracteres</FieldHint>}
        </div>
        <Button type="submit" loading={isSubmitting} className="mt-2 w-full">
          Cadastrar
        </Button>
      </form>

      <Divider />
      <p className="mb-4 text-center text-sm text-gray-600">Já tem uma conta?</p>
      <Link
        to="/"
        className="flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-gray-300 font-medium text-gray-700 hover:bg-gray-100"
      >
        <LogIn className="size-4" />
        Fazer login
      </Link>
    </AuthShell>
  )
}
