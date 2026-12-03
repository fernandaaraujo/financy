const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

/** 425000 -> "R$ 4.250,00" */
export function formatCents(cents: number) {
  return currency.format(cents / 100)
}

/** Dates are normally stored as the calendar day at 00:00 UTC, so we always format in UTC. */
const shortDate = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: '2-digit',
  timeZone: 'UTC',
})

/** "2025-11-30T00:00:00.000Z" -> "30/11/25" */
export function formatShortDate(iso: string) {
  return shortDate.format(new Date(iso))
}

/** "2025-11-30T00:00:00.000Z" -> "2025-11-30" (value for <input type="date">) */
export function toDateInputValue(iso: string) {
  return iso.slice(0, 10)
}

export function todayInputValue() {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

/** Returns NaN for invalid input. "1.234,56" | "1234.56" | "R$ 12" -> cents (123456 / 123456 / 1200). */
export function parseCurrencyToCents(value: string) {
  const cleaned = value.replace(/[^\d,.-]/g, '').trim()
  if (!cleaned) return Number.NaN
  const normalized = cleaned.includes(',') ? cleaned.replace(/\./g, '').replace(',', '.') : cleaned
  const number = Number(normalized)
  return Number.isFinite(number) ? Math.round(number * 100) : Number.NaN
}

/** Masks the amount input as the user types: digits are, in effect, cents, e.g. "8950" -> "89,50". */
export function maskCurrencyInput(raw: string) {
  const digits = raw.replace(/\D/g, '').replace(/^0+(?=\d)/, '')
  if (!digits) return ''
  const cents = Number(digits)
  return (cents / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export function centsToInputValue(cents: number) {
  return (cents / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  const first = parts[0]?.[0] ?? ''
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : ''
  return (first + last).toUpperCase()
}

const monthNames = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
]

/** Last `count` months, newest first: [{ value: "2025-11", label: "Novembro / 2025", month: 11, year: 2025 }, ...] */
export function recentMonths(count = 12) {
  const now = new Date()
  return Array.from({ length: count }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const month = date.getMonth() + 1
    const year = date.getFullYear()
    return {
      value: `${year}-${String(month).padStart(2, '0')}`,
      label: `${monthNames[month - 1]} / ${year}`,
      month,
      year,
    }
  })
}

export function pluralize(count: number, singular: string, plural: string) {
  return `${count} ${count === 1 ? singular : plural}`
}
