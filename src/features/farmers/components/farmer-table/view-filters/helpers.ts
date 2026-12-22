import type { ColumnFiltersState } from '@tanstack/react-table'
import { blankAwareLabel } from '../labels'
import type { FarmerColumnMeta } from '../table-features'

export const ACTIONS_COLUMN_ID = 'actions'

type LabeledColumn = {
  id: string
  columnDef: { meta?: FarmerColumnMeta }
}

export function isActionsColumn(columnId: string) {
  return columnId === ACTIONS_COLUMN_ID
}

export function getColumnLabel(column: LabeledColumn) {
  return column.columnDef.meta?.filterLabel ?? column.id
}

export function formatFacetLabel(column: LabeledColumn, value: unknown) {
  return (column.columnDef.meta?.filterValueFormatter ?? blankAwareLabel)(value)
}

/** The ticked values of a column, or `null` when the column is not filtered. */
export function getSelectedFilterKeys(columnFilters: ColumnFiltersState, columnId: string) {
  const match = columnFilters.find((filter) => filter.id === columnId)
  if (!match || !Array.isArray(match.value)) return null
  return match.value.map(String)
}

export function setColumnFilterValue(
  columnFilters: ColumnFiltersState,
  columnId: string,
  value: string[] | null,
): ColumnFiltersState {
  const without = columnFilters.filter((filter) => filter.id !== columnId)
  return value === null ? without : [...without, { id: columnId, value }]
}

export function moveItem<T>(items: T[], from: number, to: number): T[] {
  const next = [...items]
  const [moved] = next.splice(from, 1)
  if (moved === undefined) return items
  next.splice(to, 0, moved)
  return next
}

/** Column ids in the saved order, followed by any columns the order does not mention. */
export function orderedColumnIds(order: string[], leafIds: string[]) {
  const remaining = new Set(leafIds)
  const ordered = order.filter((id) => remaining.delete(id))
  return [...ordered, ...leafIds.filter((id) => remaining.has(id))]
}
