import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createApolloServer } from '../src/app.js'
import { buildContext } from '../src/graphql/context.js'
import { prisma } from '../src/lib/prisma.js'

const server = createApolloServer()

type GqlResult = { data?: Record<string, any> | null; errors?: { message: string; extensions?: { code?: string } }[] }

async function gql(query: string, variables: Record<string, unknown> = {}, token?: string): Promise<GqlResult> {
  const response = await server.executeOperation(
    { query, variables },
    { contextValue: buildContext(token ? `Bearer ${token}` : undefined) }
  )
  if (response.body.kind !== 'single') throw new Error('Unexpected incremental response')
  return response.body.singleResult as GqlResult
}

const SIGN_UP = `mutation($input: SignUpInput!) { signUp(input: $input) { token user { id name email } } }`
const SIGN_IN = `mutation($input: SignInInput!) { signIn(input: $input) { token user { id email } } }`
const CREATE_CATEGORY = `mutation($input: CategoryInput!) { createCategory(input: $input) { id title icon color transactionsCount } }`
const CREATE_TRANSACTION = `mutation($input: TransactionInput!) { createTransaction(input: $input) { id description amountInCents type date category { id title } } }`

async function signUp(email: string) {
  const result = await gql(SIGN_UP, { input: { name: 'Pessoa Teste', email, password: '12345678' } })
  return result.data!.signUp as { token: string; user: { id: string } }
}

beforeAll(async () => {
  await server.start()
})

afterAll(async () => {
  await server.stop()
  await prisma.$disconnect()
})

describe('auth', () => {
  it('creates an account and logs in', async () => {
    const { token, user } = await signUp('ana@teste.com')
    expect(token).toBeTruthy()
    expect(user.id).toBeTruthy()

    const login = await gql(SIGN_IN, { input: { email: 'ANA@teste.com', password: '12345678' } })
    expect(login.errors).toBeUndefined()
    expect(login.data!.signIn.user.email).toBe('ana@teste.com')

    const me = await gql(`{ me { email name } }`, {}, login.data!.signIn.token)
    expect(me.data!.me).toEqual({ email: 'ana@teste.com', name: 'Pessoa Teste' })
  })

  it('rejects duplicated e-mail, short password and wrong password', async () => {
    await signUp('bia@teste.com')
    const dup = await gql(SIGN_UP, { input: { name: 'Bia', email: 'bia@teste.com', password: '12345678' } })
    expect(dup.errors?.[0]?.extensions?.code).toBe('CONFLICT')

    const short = await gql(SIGN_UP, { input: { name: 'Bia', email: 'outra@teste.com', password: '123' } })
    expect(short.errors?.[0]?.message).toMatch(/8 caracteres/)

    const wrong = await gql(SIGN_IN, { input: { email: 'bia@teste.com', password: 'errada123' } })
    expect(wrong.errors?.[0]?.message).toBe('E-mail ou senha inválidos.')
  })

  it('blocks protected queries without a valid token', async () => {
    const noToken = await gql(`{ categories { id } }`)
    expect(noToken.errors?.[0]?.extensions?.code).toBe('UNAUTHENTICATED')

    const badToken = await gql(`{ me { id } }`, {}, 'token-invalido')
    expect(badToken.errors?.[0]?.extensions?.code).toBe('UNAUTHENTICATED')
  })

  it('updates the profile name', async () => {
    const { token } = await signUp('perfil@teste.com')
    const result = await gql(
      `mutation { updateProfile(input: { name: "Nome Novo" }) { name email } }`,
      {},
      token
    )
    expect(result.data!.updateProfile).toEqual({ name: 'Nome Novo', email: 'perfil@teste.com' })
  })
})

describe('categories', () => {
  it('creates, lists, edits and deletes a category', async () => {
    const { token } = await signUp('cat@teste.com')

    const created = await gql(
      CREATE_CATEGORY,
      { input: { title: 'Mercado', description: 'Compras', icon: 'shopping-cart', color: 'orange' } },
      token
    )
    expect(created.errors).toBeUndefined()
    const id = created.data!.createCategory.id

    const dup = await gql(CREATE_CATEGORY, { input: { title: 'Mercado', icon: 'car', color: 'blue' } }, token)
    expect(dup.errors?.[0]?.extensions?.code).toBe('CONFLICT')

    const invalid = await gql(CREATE_CATEGORY, { input: { title: 'X', icon: 'nope', color: 'blue' } }, token)
    expect(invalid.errors?.[0]?.message).toBe('Ícone inválido.')

    const updated = await gql(
      `mutation($id: ID!, $input: CategoryInput!) { updateCategory(id: $id, input: $input) { title color description } }`,
      { id, input: { title: 'Supermercado', icon: 'shopping-cart', color: 'green', description: '' } },
      token
    )
    expect(updated.data!.updateCategory).toEqual({ title: 'Supermercado', color: 'green', description: null })

    const list = await gql(`{ categories { id title } }`, {}, token)
    expect(list.data!.categories).toHaveLength(1)

    const deleted = await gql(`mutation($id: ID!) { deleteCategory(id: $id) }`, { id }, token)
    expect(deleted.data!.deleteCategory).toBe(true)

    const empty = await gql(`{ categories { id } }`, {}, token)
    expect(empty.data!.categories).toHaveLength(0)
  })
})

describe('transactions', () => {
  it('creates, filters, paginates, edits and deletes transactions', async () => {
    const { token } = await signUp('tx@teste.com')
    const food = (
      await gql(CREATE_CATEGORY, { input: { title: 'Alimentação', icon: 'utensils', color: 'blue' } }, token)
    ).data!.createCategory.id
    const salary = (
      await gql(CREATE_CATEGORY, { input: { title: 'Salário', icon: 'briefcase', color: 'green' } }, token)
    ).data!.createCategory.id

    const salaryTx = await gql(
      CREATE_TRANSACTION,
      { input: { description: 'Pagamento de Salário', amountInCents: 425000, type: 'INCOME', date: '2025-11-01', categoryId: salary } },
      token
    )
    expect(salaryTx.errors).toBeUndefined()
    expect(salaryTx.data!.createTransaction.date).toBe('2025-11-01T00:00:00.000Z')

    for (let i = 1; i <= 11; i++) {
      await gql(
        CREATE_TRANSACTION,
        { input: { description: `Almoço ${i}`, amountInCents: 1000 * i, type: 'EXPENSE', date: `2025-11-${String(i + 1).padStart(2, '0')}`, categoryId: food } },
        token
      )
    }
    await gql(
      CREATE_TRANSACTION,
      { input: { description: 'Jantar de outubro', amountInCents: 5000, type: 'EXPENSE', date: '2025-10-15', categoryId: food } },
      token
    )

    const invalid = await gql(
      CREATE_TRANSACTION,
      { input: { description: 'Zero', amountInCents: 0, type: 'EXPENSE', date: '2025-11-01', categoryId: food } },
      token
    )
    expect(invalid.errors?.[0]?.message).toBe('O valor deve ser maior que zero.')

    const LIST = `query($filter: TransactionsFilter, $page: Int, $perPage: Int) {
      transactions(filter: $filter, page: $page, perPage: $perPage) { total page totalPages items { id description type } }
    }`

    const page1 = await gql(LIST, { page: 1, perPage: 10 }, token)
    expect(page1.data!.transactions.total).toBe(13)
    expect(page1.data!.transactions.totalPages).toBe(2)
    expect(page1.data!.transactions.items).toHaveLength(10)
    expect(page1.data!.transactions.items[0].description).toBe('Almoço 11')

    const november = await gql(LIST, { filter: { month: 11, year: 2025 } }, token)
    expect(november.data!.transactions.total).toBe(12)

    const incomes = await gql(LIST, { filter: { type: 'INCOME' } }, token)
    expect(incomes.data!.transactions.total).toBe(1)

    const search = await gql(LIST, { filter: { search: 'jantar' } }, token)
    expect(search.data!.transactions.items.map((t: { description: string }) => t.description)).toEqual(['Jantar de outubro'])

    const byCategory = await gql(LIST, { filter: { categoryId: salary } }, token)
    expect(byCategory.data!.transactions.total).toBe(1)

    const id = salaryTx.data!.createTransaction.id
    const updated = await gql(
      `mutation($id: ID!, $input: TransactionInput!) { updateTransaction(id: $id, input: $input) { description amountInCents } }`,
      { id, input: { description: 'Salário', amountInCents: 500000, type: 'INCOME', date: '2025-11-01', categoryId: salary } },
      token
    )
    expect(updated.data!.updateTransaction).toEqual({ description: 'Salário', amountInCents: 500000 })

    const summary = await gql(`{ summary(month: 11, year: 2025) { balanceInCents monthIncomeInCents monthExpenseInCents } }`, {}, token)
    // expenses: 1000*(1..11) = 66000 in November + 5000 in October
    expect(summary.data!.summary).toEqual({ balanceInCents: 500000 - 66000 - 5000, monthIncomeInCents: 500000, monthExpenseInCents: 66000 })

    const categories = await gql(`{ categories { title transactionsCount totalAmountInCents } }`, {}, token)
    expect(categories.data!.categories).toContainEqual({ title: 'Alimentação', transactionsCount: 12, totalAmountInCents: 71000 })

    const stats = await gql(`{ categoriesStats { totalCategories totalTransactions mostUsedCategory { title } } }`, {}, token)
    expect(stats.data!.categoriesStats).toEqual({ totalCategories: 2, totalTransactions: 13, mostUsedCategory: { title: 'Alimentação' } })

    const deleted = await gql(`mutation($id: ID!) { deleteTransaction(id: $id) }`, { id }, token)
    expect(deleted.data!.deleteTransaction).toBe(true)
  })

  it('keeps transactions when their category is deleted', async () => {
    const { token } = await signUp('setnull@teste.com')
    const cat = (await gql(CREATE_CATEGORY, { input: { title: 'Lazer', icon: 'ticket', color: 'pink' } }, token)).data!.createCategory.id
    await gql(CREATE_TRANSACTION, { input: { description: 'Show', amountInCents: 20000, type: 'EXPENSE', date: '2025-11-10', categoryId: cat } }, token)
    await gql(`mutation($id: ID!) { deleteCategory(id: $id) }`, { id: cat }, token)

    const list = await gql(`{ transactions { items { description category { id } } } }`, {}, token)
    expect(list.data!.transactions.items).toEqual([{ description: 'Show', category: null }])
  })
})

describe('data isolation between users', () => {
  it('a user cannot see or change data from another user', async () => {
    const alice = await signUp('alice@teste.com')
    const bob = await signUp('bob@teste.com')

    const aliceCat = (
      await gql(CREATE_CATEGORY, { input: { title: 'Privada', icon: 'gift', color: 'red' } }, alice.token)
    ).data!.createCategory.id
    const aliceTx = (
      await gql(CREATE_TRANSACTION, { input: { description: 'Segredo', amountInCents: 100, type: 'EXPENSE', date: '2025-11-01', categoryId: aliceCat } }, alice.token)
    ).data!.createTransaction.id

    const bobCategories = await gql(`{ categories { id } }`, {}, bob.token)
    expect(bobCategories.data!.categories).toHaveLength(0)

    const bobTransactions = await gql(`{ transactions { total } }`, {}, bob.token)
    expect(bobTransactions.data!.transactions.total).toBe(0)

    const editCat = await gql(
      `mutation($id: ID!) { updateCategory(id: $id, input: { title: "Hack", icon: "car", color: "blue" }) { id } }`,
      { id: aliceCat },
      bob.token
    )
    expect(editCat.errors?.[0]?.extensions?.code).toBe('NOT_FOUND')

    const deleteTx = await gql(`mutation($id: ID!) { deleteTransaction(id: $id) }`, { id: aliceTx }, bob.token)
    expect(deleteTx.errors?.[0]?.extensions?.code).toBe('NOT_FOUND')

    const useOthersCategory = await gql(
      CREATE_TRANSACTION,
      { input: { description: 'Bob', amountInCents: 100, type: 'EXPENSE', date: '2025-11-01', categoryId: aliceCat } },
      bob.token
    )
    expect(useOthersCategory.errors?.[0]?.extensions?.code).toBe('NOT_FOUND')
  })
})
