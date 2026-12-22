import { useState } from 'react'
import type { ColumnFiltersState, RowData } from '@tanstack/react-table'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { formatNumber } from '@/lib/format'
import { getFilterValueKey } from '../filter-fns'
import type { FarmerColumnMeta } from '../table-features'
import type { FarmerTable } from '../use-farmer-table'
import {
  formatFacetLabel,
  getColumnLabel,
  getSelectedFilterKeys,
  isActionsColumn,
  setColumnFilterValue,
} from './helpers'

type FacetOption = { key: string; label: string; count: number }

type FilterableColumn = {
  id: string
  columnDef: { meta?: FarmerColumnMeta }
  getFacetedUniqueValues: () => Map<unknown, number>
}

function facetOptions(column: FilterableColumn): FacetOption[] {
  const counts = new Map<string, FacetOption>()
  for (const [value, count] of column.getFacetedUniqueValues()) {
    const key = getFilterValueKey(value)
    const existing = counts.get(key)
    if (existing) existing.count += count
    else counts.set(key, { key, label: formatFacetLabel(column, value), count })
  }
  return [...counts.values()].sort((a, b) =>
    a.label.localeCompare(b.label, undefined, { numeric: true, sensitivity: 'base' }),
  )
}

function selectionSummary(selected: string[] | null) {
  if (selected === null) return 'All'
  if (selected.length === 0) return 'None'
  return `${formatNumber(selected.length)} selected`
}

type FilterSectionProps = {
  column: FilterableColumn
  columnFilters: ColumnFiltersState
  onColumnFiltersChange: (next: ColumnFiltersState) => void
}

function FilterSection({ column, columnFilters, onColumnFiltersChange }: FilterSectionProps) {
  const [query, setQuery] = useState('')
  const options = facetOptions(column)
  const selectedKeys = getSelectedFilterKeys(columnFilters, column.id)
  const allKeys = options.map((option) => option.key)
  const needle = query.trim().toLowerCase()
  const visibleOptions = options.filter((option) => option.label.toLowerCase().includes(needle))
  const selectedCount = selectedKeys === null ? options.length : selectedKeys.length

  const setSelection = (keys: string[] | null) =>
    onColumnFiltersChange(setColumnFilterValue(columnFilters, column.id, keys))

  const toggle = (key: string, checked: boolean) => {
    const next = new Set(selectedKeys ?? allKeys)
    if (checked) next.add(key)
    else next.delete(key)
    setSelection(next.size === allKeys.length ? null : [...next])
  }

  return (
    <div className="flex flex-col gap-3">
      <Input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search values"
        aria-label={`Search ${getColumnLabel(column)} values`}
      />
      <div className="flex max-h-56 flex-col gap-1 overflow-y-auto">
        {visibleOptions.length === 0 ? (
          <p className="text-sm text-muted-foreground">No matching values.</p>
        ) : (
          visibleOptions.map((option) => {
            const id = `filter-${column.id}-${option.key || 'blank'}`
            return (
              <label
                key={option.key || 'blank'}
                htmlFor={id}
                className="flex min-h-9 cursor-pointer items-center gap-3 rounded-lg border bg-card px-3"
              >
                <Checkbox
                  id={id}
                  checked={selectedKeys === null || selectedKeys.includes(option.key)}
                  onCheckedChange={(checked) => toggle(option.key, checked)}
                />
                <span className="min-w-0 flex-1 truncate text-sm">{option.label}</span>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {formatNumber(option.count)}
                </span>
              </label>
            )
          })
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground tabular-nums">
          {formatNumber(selectedCount)} of {formatNumber(options.length)}
        </p>
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={() => setSelection(null)}>
            Select all
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setSelection([])}>
            Deselect all
          </Button>
        </div>
      </div>
    </div>
  )
}

type FiltersTabProps<TData extends RowData> = {
  table: FarmerTable<TData>
  columnFilters: ColumnFiltersState
  onColumnFiltersChange: (next: ColumnFiltersState) => void
}

export function FiltersTab<TData extends RowData>({
  table,
  columnFilters,
  onColumnFiltersChange,
}: FiltersTabProps<TData>) {
  const columns = table
    .getAllLeafColumns()
    .filter((column) => !isActionsColumn(column.id) && column.getCanFilter())

  return (
    <Accordion>
      {columns.map((column) => (
        <AccordionItem key={column.id} value={column.id}>
          <AccordionTrigger>
            <span className="flex min-w-0 flex-1 items-center justify-between gap-3 pr-2">
              <span className="truncate">{getColumnLabel(column)}</span>
              <span className="shrink-0 text-xs font-normal text-muted-foreground">
                {selectionSummary(getSelectedFilterKeys(columnFilters, column.id))}
              </span>
            </span>
          </AccordionTrigger>
          <AccordionContent>
            <FilterSection
              column={column}
              columnFilters={columnFilters}
              onColumnFiltersChange={onColumnFiltersChange}
            />
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
