import type { ReactNode } from 'react'
import type { RowData } from '@tanstack/react-table'
import { ListTree, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { formatNumber } from '@/lib/format'
import type { ColumnPreferencesStore } from './column-preferences'
import type { FarmerTable } from './use-farmer-table'
import { ViewFiltersSheet } from './view-filters/view-filters-sheet'

type FarmerTableToolbarProps<TData extends RowData> = {
  table: FarmerTable<TData>
  preferences: ColumnPreferencesStore
  search: string
  onSearchChange: (search: string) => void
  searchLabel: string
  isLoading: boolean
  /** What one row is, for the row count. */
  noun?: { singular: string; plural: string }
  /** The column behind the one-click grouping button. */
  quickGroup?: { columnId: string; label: string }
  /** Lets "Clear filters" cover the quick filters passed as `children`. */
  quickFilters?: { isActive: boolean; onClear: () => void }
  /** Extra quick filters shown after the search box. */
  children?: ReactNode
}

const FARMER_NOUN = { singular: 'farmer', plural: 'farmers' }
const FAMILY_GROUP = { columnId: 'family', label: 'family' }

export function FarmerTableToolbar<TData extends RowData>({
  table,
  preferences,
  search,
  onSearchChange,
  searchLabel,
  isLoading,
  noun = FARMER_NOUN,
  quickGroup = FAMILY_GROUP,
  quickFilters,
  children,
}: FarmerTableToolbarProps<TData>) {
  const { grouping, columnFilters } = table.state
  const isFiltered = search !== '' || columnFilters.length > 0 || quickFilters?.isActive
  const isQuickGrouped = grouping.length === 1 && grouping[0] === quickGroup.columnId
  const shown = table.getFilteredRowModel().rows.length
  const total = table.getCoreRowModel().rows.length

  const toggleQuickGrouping = () => {
    table.setGrouping(isQuickGrouped ? [] : [quickGroup.columnId])
    table.setExpanded(isQuickGrouped ? {} : true)
    table.setPageIndex(0)
  }

  const clearFilters = () => {
    onSearchChange('')
    table.setColumnFilters([])
    quickFilters?.onClear()
    table.setPageIndex(0)
  }

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center">
      <InputGroup className="lg:max-w-xs">
        <InputGroupAddon>
          <Search aria-hidden />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          placeholder="Search any column"
          aria-label={searchLabel}
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </InputGroup>
      {children}
      <div className="flex flex-wrap items-center gap-2 lg:ml-auto">
        {!isLoading && (
          <span className="mr-1 font-secondary text-sm text-muted-foreground tabular-nums">
            {shown === total
              ? `${formatNumber(total)} ${total === 1 ? noun.singular : noun.plural}`
              : `${formatNumber(shown)} of ${formatNumber(total)} ${noun.plural}`}
          </span>
        )}
        <Button
          variant={isQuickGrouped ? 'secondary' : 'outline'}
          aria-pressed={isQuickGrouped}
          onClick={toggleQuickGrouping}
        >
          <ListTree data-icon="inline-start" />
          {isQuickGrouped ? 'Ungroup' : `Group by ${quickGroup.label}`}
        </Button>
        {isFiltered && (
          <Button variant="ghost" onClick={clearFilters}>
            <X data-icon="inline-start" />
            Clear filters
          </Button>
        )}
        <ViewFiltersSheet table={table} preferences={preferences} />
      </div>
    </div>
  )
}
