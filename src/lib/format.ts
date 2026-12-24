const numberFormat = new Intl.NumberFormat('en-IN')
const decimalFormat = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})
const currencyFormat = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
})
const dateFormat = new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
const dateTimeFormat = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})
const timeFormat = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit' })

export const formatNumber = (value: number) => numberFormat.format(value)
export const formatDecimal = (value: number) => decimalFormat.format(value)
export const formatCurrency = (value: number) => currencyFormat.format(value)
export const formatDate = (value: string | Date) => dateFormat.format(new Date(value))
export const formatDateTime = (value: string | Date) => dateTimeFormat.format(new Date(value))
export const formatTime = (value: string | Date) => timeFormat.format(new Date(value))

export function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}
