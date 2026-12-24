function isValidDate(date: Date | undefined) {
  if (!date) return false
  return !Number.isNaN(date.getTime())
}

/** Parses YYYY-MM-DD into a local Date (for form string values). */
export function parseDateOnlyString(value: string): Date | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim())
  if (!match) return undefined

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)

  if (
    !isValidDate(date) ||
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return undefined
  }

  return date
}

/** Formats a Date as YYYY-MM-DD for API/form string storage. */
export function formatDateOnlyString(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Parses manually typed dates.
 * Accepts dd.mm.yy, dd.mm.yyyy, dd/mm/yy, dd-mm-yyyy, etc. (day-first)
 * Also accepts YYYY-MM-DD, and falls back to native Date parsing for
 * things like "June 01, 2025".
 */
export function parseDate(input: string): Date | undefined {
  const trimmed = input.trim()
  if (!trimmed) return undefined

  const iso = parseDateOnlyString(trimmed)
  if (iso) return iso

  const match = trimmed.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})$/)
  if (match) {
    const [, d, m, y] = match
    const day = Number.parseInt(d, 10)
    const month = Number.parseInt(m, 10)
    let year = Number.parseInt(y, 10)

    if (y.length === 2) {
      // pivot: 00-69 -> 2000s, 70-99 -> 1900s
      year += year < 70 ? 2000 : 1900
    }

    if (month < 1 || month > 12 || day < 1 || day > 31) return undefined

    const date = new Date(year, month - 1, day)
    // guards against overflow, e.g. 31.02.26 rolling into March
    if (date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day) {
      return date
    }
    return undefined
  }

  const fallback = new Date(trimmed)
  return isValidDate(fallback) ? fallback : undefined
}

/** True when `date` falls on or between optional YYYY-MM-DD bounds. */
export function isDateInRange(date: Date, min?: string, max?: string) {
  const key = formatDateOnlyString(date)
  if (min && key < min) return false
  if (max && key > max) return false
  return true
}
