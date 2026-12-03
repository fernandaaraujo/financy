import { ApolloClient, ApolloLink, HttpLink, InMemoryCache } from '@apollo/client'
import { CombinedGraphQLErrors } from '@apollo/client/errors'
import { SetContextLink } from '@apollo/client/link/context'
import { ErrorLink } from '@apollo/client/link/error'
import { env } from '@/env'
import { authStore } from './auth-store'

const httpLink = new HttpLink({ uri: env.VITE_BACKEND_URL })

const authLink = new SetContextLink((prevContext) => {
  const token = authStore.getToken()
  return {
    headers: {
      ...prevContext.headers,
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
  }
})

/** Session expired or invalid token: log out and drop cached user data. */
const errorLink = new ErrorLink(({ error }) => {
  if (
    CombinedGraphQLErrors.is(error) &&
    error.errors.some((e) => e.extensions?.code === 'UNAUTHENTICATED') &&
    authStore.getToken()
  ) {
    authStore.clear()
    void apolloClient.clearStore()
  }
})

export const apolloClient = new ApolloClient({
  link: ApolloLink.from([errorLink, authLink, httpLink]),
  cache: new InMemoryCache(),
  defaultOptions: {
    watchQuery: { fetchPolicy: 'cache-and-network' },
  },
})

/** Readable message from an Apollo/GraphQL error. */
export function getErrorMessage(error: unknown, fallback = 'Algo deu errado. Tente novamente.') {
  if (CombinedGraphQLErrors.is(error)) return error.errors[0]?.message ?? fallback
  if (error instanceof Error && error.message) {
    return error.message.includes('Failed to fetch') ? 'Não foi possível conectar à API.' : error.message
  }
  return fallback
}
