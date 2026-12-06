/** the saved GitHub data: one count per day, starting at `from` */
export interface Activity {
  user: string
  updated: string
  /** public repositories, as the GitHub profile counts them */
  repos?: number
  from: string
  counts: number[]
}

export type Level = 0 | 1 | 2 | 3 | 4

export interface Day {
  /** position in the year, for the readout */
  index: number
  date: string
  count: number
  level: Level
}

const DAY = 86_400_000

function addDays(date: string, n: number) {
  return new Date(Date.parse(date + 'T00:00:00Z') + n * DAY).toISOString().slice(0, 10)
}

/** 0 = Sunday, like the GitHub calendar */
export const weekday = (date: string) => new Date(date + 'T00:00:00Z').getUTCDay()

/**
 * four shades of amber, cut at the quarters of the busy days, the way GitHub does it;
 * a quiet year and a busy one both use the whole range
 */
function levels(counts: number[]) {
  const busy = counts.filter((n) => n > 0).sort((a, b) => a - b)
  const at = (q: number) => busy[Math.floor((busy.length - 1) * q)] ?? 0
  const cuts = [at(0.25), at(0.5), at(0.75)]
  return (n: number): Level => {
    if (n === 0) return 0
    if (n <= cuts[0]!) return 1
    if (n <= cuts[1]!) return 2
    if (n <= cuts[2]!) return 3
    return 4
  }
}

export function activityDays(activity: Activity): Day[] {
  const level = levels(activity.counts)
  return activity.counts.map((count, index) => ({
    index,
    date: addDays(activity.from, index),
    count,
    level: level(count),
  }))
}

/** columns of seven, Sunday on top; the first week is padded so the rows line up */
export function toWeeks(days: Day[]): (Day | null)[][] {
  const weeks: (Day | null)[][] = []
  let week: (Day | null)[] = Array.from({ length: weekday(days[0]?.date ?? '') || 0 }, () => null)
  for (const day of days) {
    week.push(day)
    if (week.length === 7) {
      weeks.push(week)
      week = []
    }
  }
  if (week.length) weeks.push(week)
  return weeks
}

/** the column where each month begins, for the labels over the grid */
export function monthStarts(weeks: (Day | null)[][]) {
  const starts: { column: number; month: number }[] = []
  let last = -1
  weeks.forEach((week, column) => {
    const first = week.find((d) => d)
    if (!first) return
    const month = Number(first.date.slice(5, 7)) - 1
    if (month !== last) starts.push({ column, month })
    last = month
  })
  // a month that only shows its last few days would crowd the next label
  if (starts.length > 1 && starts[1]!.column - starts[0]!.column < 3) starts.shift()
  return starts
}

export function monthTotals(days: Day[]) {
  const totals = new Map<string, number>()
  for (const day of days) {
    const ym = day.date.slice(0, 7)
    totals.set(ym, (totals.get(ym) ?? 0) + day.count)
  }
  return [...totals].map(([month, total]) => ({ month, total }))
}

export const totalOf = (days: Day[]) => days.reduce((sum, day) => sum + day.count, 0)

export const activeDays = (days: Day[]) => days.filter((day) => day.count > 0).length

/** the most days in a row with at least one contribution */
export function longestStreak(days: Day[]) {
  let best = 0
  let run = 0
  for (const day of days) {
    run = day.count > 0 ? run + 1 : 0
    best = Math.max(best, run)
  }
  return best
}

/** the week (a column of the grid) with the most contributions; the latest one wins a tie */
export function busiestWeek(weeks: (Day | null)[][]) {
  let best: { start: string; total: number } | undefined
  for (const week of weeks) {
    const days = week.filter((d): d is Day => d !== null)
    const total = totalOf(days)
    if (days[0] && (!best || total >= best.total)) best = { start: days[0].date, total }
  }
  return best
}

/** the busiest day; the latest one wins a tie */
export const busiest = (days: Day[]) =>
  days.reduce<Day | undefined>((best, day) => (!best || day.count >= best.count ? day : best), undefined)
