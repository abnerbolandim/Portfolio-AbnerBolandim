const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

function parse(ym: string) {
  const [year = 0, month = 1] = ym.split('-').map(Number)
  return { year, month }
}

/** 'YYYY-MM' as a count of months, so dates can be compared and placed */
export function toMonthIndex(ym: string) {
  const { year, month } = parse(ym)
  return year * 12 + month - 1
}

export function currentMonth(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

export function formatMonth(ym: string) {
  const { year, month } = parse(ym)
  return `${MONTHS[month - 1]} ${year}`
}

export function formatRange(from: string, to?: string) {
  if (!to || to === from) return formatMonth(from)
  return `${formatMonth(from)} — ${formatMonth(to)}`
}
