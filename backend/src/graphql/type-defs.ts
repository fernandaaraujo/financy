export const typeDefs = /* GraphQL */ `
  scalar DateTime

  enum TransactionType {
    INCOME
    EXPENSE
  }

  type User {
    id: ID!
    name: String!
    email: String!
    createdAt: DateTime!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  type Category {
    id: ID!
    title: String!
    description: String
    icon: String!
    color: String!
    "Quantidade de transações vinculadas à categoria"
    transactionsCount: Int!
    "Soma (em centavos) dos valores das transações da categoria"
    totalAmountInCents: Int!
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  type Transaction {
    id: ID!
    description: String!
    "Valor em centavos, sempre positivo. O sentido vem do campo type."
    amountInCents: Int!
    type: TransactionType!
    date: DateTime!
    category: Category
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  type TransactionPage {
    items: [Transaction!]!
    total: Int!
    page: Int!
    perPage: Int!
    totalPages: Int!
  }

  type Summary {
    "Saldo de todas as transações (receitas - despesas), em centavos"
    balanceInCents: Int!
    "Receitas do mês informado, em centavos"
    monthIncomeInCents: Int!
    "Despesas do mês informado, em centavos"
    monthExpenseInCents: Int!
  }

  type CategoriesStats {
    totalCategories: Int!
    totalTransactions: Int!
    mostUsedCategory: Category
  }

  input SignUpInput {
    name: String!
    email: String!
    password: String!
  }

  input SignInInput {
    email: String!
    password: String!
  }

  input UpdateProfileInput {
    name: String!
  }

  input CategoryInput {
    title: String!
    description: String
    icon: String!
    color: String!
  }

  input TransactionInput {
    description: String!
    amountInCents: Int!
    type: TransactionType!
    date: DateTime!
    categoryId: ID!
  }

  input TransactionsFilter {
    search: String
    type: TransactionType
    categoryId: ID
    "Mês de 1 a 12. Usado junto com year."
    month: Int
    year: Int
  }

  type Query {
    me: User!
    summary(month: Int, year: Int): Summary!

    categories: [Category!]!
    category(id: ID!): Category!
    categoriesStats: CategoriesStats!

    transactions(filter: TransactionsFilter, page: Int = 1, perPage: Int = 10): TransactionPage!
    transaction(id: ID!): Transaction!
  }

  type Mutation {
    signUp(input: SignUpInput!): AuthPayload!
    signIn(input: SignInInput!): AuthPayload!
    updateProfile(input: UpdateProfileInput!): User!

    createCategory(input: CategoryInput!): Category!
    updateCategory(id: ID!, input: CategoryInput!): Category!
    deleteCategory(id: ID!): Boolean!

    createTransaction(input: TransactionInput!): Transaction!
    updateTransaction(id: ID!, input: TransactionInput!): Transaction!
    deleteTransaction(id: ID!): Boolean!
  }
`
