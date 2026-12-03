import { useQuery } from '@apollo/client/react'
import { Link, NavLink, Outlet } from 'react-router'
import { ME } from '@/graphql/operations'
import { initials } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Logo } from './logo'

const links = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/transacoes', label: 'Transações', end: false },
  { to: '/categorias', label: 'Categorias', end: false },
]

export function AppLayout() {
  const { data } = useQuery(ME)
  const name = data?.me.name ?? ''

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-3 md:h-16 md:flex-nowrap md:px-12 md:py-0">
          <Link to="/" aria-label="Financy — Dashboard" className="text-sm">
            <Logo />
          </Link>

          <nav
            aria-label="Principal"
            className="order-3 flex w-full items-center justify-center gap-5 text-sm md:order-none md:w-auto"
          >
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  cn('transition-colors', isActive ? 'font-semibold text-brand-base' : 'text-gray-600 hover:text-gray-800')
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <Link
            to="/perfil"
            aria-label="Meu perfil"
            title={name}
            className="inline-flex size-9 items-center justify-center rounded-full bg-gray-300 text-sm font-medium text-gray-800 hover:bg-gray-400/70"
          >
            {name ? initials(name) : ''}
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 md:px-12 md:py-12">
        <Outlet />
      </main>
    </div>
  )
}
