import { gql, type TypedDocumentNode } from '@apollo/client'

export type TransactionType = 'INCOME' | 'EXPENSE'

export type User = { id: string; name: string; email: string }

export type Category = {
  id: string
  title: string
  description: string | null
  icon: string
  color: string
  transactionsCount: number
  totalAmountInCents: number
}

export type Transaction = {
  id: string
  description: string
  amountInCents: number
  type: TransactionType
  date: string
  category: Pick<Category, 'id' | 'title' | 'icon' | 'color'> | null
}

export type TransactionsFilter = {
  search?: string | null
  type?: TransactionType | null
  categoryId?: string | null
  month?: number | null
  year?: number | null
}

const CATEGORY_FIELDS = gql`
  fragment CategoryFields on Category {
    id
    title
    description
    icon
    color
    transactionsCount
    totalAmountInCents
  }
`

const TRANSACTION_FIELDS = gql`
  fragment TransactionFields on Transaction {
    id
    description
    amountInCents
    type
    date
    category {
      id
      title
      icon
      color
    }
  }
`

/* ---------------------------------- Auth ---------------------------------- */

type AuthPayload = { token: string; user: User }

export const SIGN_IN: TypedDocumentNode<
  { signIn: AuthPayload },
  { input: { email: string; password: string } }
> = gql`
  mutation SignIn($input: SignInInput!) {
    signIn(input: $input) {
      token
      user { id name email }
    }
  }
`

export const SIGN_UP: TypedDocumentNode<
  { signUp: AuthPayload },
  { input: { name: string; email: string; password: string } }
> = gql`
  mutation SignUp($input: SignUpInput!) {
    signUp(input: $input) {
      token
      user { id name email }
    }
  }
`

export const ME: TypedDocumentNode<{ me: User }, Record<string, never>> = gql`
  query Me {
    me { id name email }
  }
`

export const UPDATE_PROFILE: TypedDocumentNode<{ updateProfile: User }, { input: { name: string } }> = gql`
  mutation UpdateProfile($input: UpdateProfileInput!) {
    updateProfile(input: $input) { id name email }
  }
`

/* -------------------------------- Dashboard ------------------------------- */

export const DASHBOARD: TypedDocumentNode<
  {
    summary: { balanceInCents: number; monthIncomeInCents: number; monthExpenseInCents: number }
    transactions: { items: Transaction[] }
    categories: Category[]
  },
  Record<string, never>
> = gql`
  ${CATEGORY_FIELDS}
  ${TRANSACTION_FIELDS}
  query Dashboard {
    summary { balanceInCents monthIncomeInCents monthExpenseInCents }
    transactions(page: 1, perPage: 5) { items { ...TransactionFields } }
    categories { ...CategoryFields }
  }
`

/* ------------------------------- Categories ------------------------------- */

export type CategoryInput = { title: string; description?: string | null; icon: string; color: string }

export const CATEGORIES: TypedDocumentNode<{ categories: Category[] }, Record<string, never>> = gql`
  ${CATEGORY_FIELDS}
  query Categories {
    categories { ...CategoryFields }
  }
`

export const CATEGORIES_PAGE: TypedDocumentNode<
  {
    categories: Category[]
    categoriesStats: {
      totalCategories: number
      totalTransactions: number
      mostUsedCategory: Pick<Category, 'id' | 'title' | 'icon' | 'color'> | null
    }
  },
  Record<string, never>
> = gql`
  ${CATEGORY_FIELDS}
  query CategoriesPage {
    categories { ...CategoryFields }
    categoriesStats {
      totalCategories
      totalTransactions
      mostUsedCategory { id title icon color }
    }
  }
`

export const CREATE_CATEGORY: TypedDocumentNode<{ createCategory: Category }, { input: CategoryInput }> = gql`
  ${CATEGORY_FIELDS}
  mutation CreateCategory($input: CategoryInput!) {
    createCategory(input: $input) { ...CategoryFields }
  }
`

export const UPDATE_CATEGORY: TypedDocumentNode<
  { updateCategory: Category },
  { id: string; input: CategoryInput }
> = gql`
  ${CATEGORY_FIELDS}
  mutation UpdateCategory($id: ID!, $input: CategoryInput!) {
    updateCategory(id: $id, input: $input) { ...CategoryFields }
  }
`

export const DELETE_CATEGORY: TypedDocumentNode<{ deleteCategory: boolean }, { id: string }> = gql`
  mutation DeleteCategory($id: ID!) {
    deleteCategory(id: $id)
  }
`

/* ------------------------------ Transactions ------------------------------ */

export type TransactionInput = {
  description: string
  amountInCents: number
  type: TransactionType
  date: string
  categoryId: string
}

export const TRANSACTIONS: TypedDocumentNode<
  {
    transactions: { items: Transaction[]; total: number; page: number; perPage: number; totalPages: number }
  },
  { filter?: TransactionsFilter; page?: number; perPage?: number }
> = gql`
  ${TRANSACTION_FIELDS}
  query Transactions($filter: TransactionsFilter, $page: Int, $perPage: Int) {
    transactions(filter: $filter, page: $page, perPage: $perPage) {
      items { ...TransactionFields }
      total
      page
      perPage
      totalPages
    }
  }
`

export const CREATE_TRANSACTION: TypedDocumentNode<
  { createTransaction: Transaction },
  { input: TransactionInput }
> = gql`
  ${TRANSACTION_FIELDS}
  mutation CreateTransaction($input: TransactionInput!) {
    createTransaction(input: $input) { ...TransactionFields }
  }
`

export const UPDATE_TRANSACTION: TypedDocumentNode<
  { updateTransaction: Transaction },
  { id: string; input: TransactionInput }
> = gql`
  ${TRANSACTION_FIELDS}
  mutation UpdateTransaction($id: ID!, $input: TransactionInput!) {
    updateTransaction(id: $id, input: $input) { ...TransactionFields }
  }
`

export const DELETE_TRANSACTION: TypedDocumentNode<{ deleteTransaction: boolean }, { id: string }> = gql`
  mutation DeleteTransaction($id: ID!) {
    deleteTransaction(id: $id)
  }
`

/** Queries that rest on transactions/categories and must refresh after any mutation. */
export const DATA_QUERIES = ['Dashboard', 'Transactions', 'Categories', 'CategoriesPage']
