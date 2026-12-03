/**
 * Dados de exemplo: cria a "Conta teste" (conta@teste.com / 12345678)
 * com categorias e transações parecidas com as do Figma.
 * Rode com: pnpm db:seed
 */
import bcrypt from 'bcryptjs'
import { prisma } from '../src/lib/prisma.js'

const categories = [
  { title: 'Alimentação', description: 'Restaurantes, delivery e refeições', icon: 'utensils', color: 'blue' },
  { title: 'Entretenimento', description: 'Cinema, jogos e lazer', icon: 'ticket', color: 'pink' },
  { title: 'Investimento', description: 'Aplicações e retornos financeiros', icon: 'piggy-bank', color: 'green' },
  { title: 'Mercado', description: 'Compras de supermercado e mantimentos', icon: 'shopping-cart', color: 'orange' },
  { title: 'Salário', description: 'Renda mensal e bonificações', icon: 'briefcase', color: 'green' },
  { title: 'Saúde', description: 'Medicamentos, consultas e exames', icon: 'heart-pulse', color: 'red' },
  { title: 'Transporte', description: 'Gasolina, transporte público e viagens', icon: 'car', color: 'purple' },
  { title: 'Utilidades', description: 'Energia, água, internet e telefone', icon: 'tool-case', color: 'yellow' },
]

const transactions = [
  { description: 'Pagamento de Salário', amount: 4250, type: 'INCOME', days: 0, category: 'Salário' },
  { description: 'Jantar no Restaurante', amount: 89.5, type: 'EXPENSE', days: 1, category: 'Alimentação' },
  { description: 'Posto de Gasolina', amount: 100, type: 'EXPENSE', days: 2, category: 'Transporte' },
  { description: 'Compras no Mercado', amount: 156.8, type: 'EXPENSE', days: 3, category: 'Mercado' },
  { description: 'Retorno de Investimento', amount: 340.25, type: 'INCOME', days: 5, category: 'Investimento' },
  { description: 'Aluguel', amount: 1700, type: 'EXPENSE', days: 5, category: 'Utilidades' },
  { description: 'Freelance', amount: 2500, type: 'INCOME', days: 7, category: 'Salário' },
  { description: 'Cinema', amount: 64, type: 'EXPENSE', days: 9, category: 'Entretenimento' },
  { description: 'Conta de Internet', amount: 120, type: 'EXPENSE', days: 10, category: 'Utilidades' },
  { description: 'Almoço de domingo', amount: 72.4, type: 'EXPENSE', days: 12, category: 'Alimentação' },
  { description: 'Uber', amount: 38.9, type: 'EXPENSE', days: 14, category: 'Transporte' },
  { description: 'Farmácia', amount: 45.7, type: 'EXPENSE', days: 40, category: 'Saúde' },
]

function daysAgo(days: number) {
  const now = new Date()
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - days))
}

async function main() {
  const email = 'conta@teste.com'
  await prisma.user.deleteMany({ where: { email } })

  const user = await prisma.user.create({
    data: { name: 'Conta teste', email, passwordHash: await bcrypt.hash('12345678', 10) },
  })

  const idByTitle = new Map<string, string>()
  for (const category of categories) {
    const created = await prisma.category.create({ data: { ...category, userId: user.id } })
    idByTitle.set(category.title, created.id)
  }

  for (const t of transactions) {
    await prisma.transaction.create({
      data: {
        description: t.description,
        amountInCents: Math.round(t.amount * 100),
        type: t.type,
        date: daysAgo(t.days),
        categoryId: idByTitle.get(t.category) ?? null,
        userId: user.id,
      },
    })
  }

  console.log('✅ Seed concluído. Login: conta@teste.com / 12345678')
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
