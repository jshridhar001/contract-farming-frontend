import { formatNumber } from '@/lib/format'

export function Blank() {
  return <span className="text-muted-foreground">—</span>
}

/** Summary shown in group rows for columns that are not grouped. */
export function UniqueCount({ getValue }: { getValue: () => unknown }) {
  const count = getValue()
  return (
    <span className="text-muted-foreground tabular-nums">
      {formatNumber(typeof count === 'number' ? count : 0)} unique
    </span>
  )
}
