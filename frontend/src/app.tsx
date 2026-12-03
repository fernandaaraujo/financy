import { Navigate, Route, Routes } from 'react-router'
import { AppLayout } from '@/components/app-layout'
import { useAuthToken } from '@/lib/auth-store'
import { LoginPage, SignUpPage } from '@/pages/auth-pages'
import { CategoriesPage } from '@/pages/categories-page'
import { DashboardPage } from '@/pages/dashboard-page'
import { ProfilePage } from '@/pages/profile-page'
import { TransactionsPage } from '@/pages/transactions-page'

export function App() {
  const token = useAuthToken()

  if (!token) {
    return (
      <Routes>
        {/* "/" mostra o login quando o usuário está deslogado */}
        <Route path="/" element={<LoginPage />} />
        <Route path="/cadastro" element={<SignUpPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    )
  }

  return (
    <Routes>
      <Route element={<AppLayout />}>
        {/* "/" mostra o dashboard quando o usuário está logado */}
        <Route path="/" element={<DashboardPage />} />
        <Route path="/transacoes" element={<TransactionsPage />} />
        <Route path="/categorias" element={<CategoriesPage />} />
        <Route path="/perfil" element={<ProfilePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
