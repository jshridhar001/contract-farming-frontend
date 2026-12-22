import type { ReactNode } from 'react'
import type { RowData } from '@tanstack/react-table'
import { ListTree, Search } from 'lucide-react'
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
  /** Extra quick filters shown after the search box. */
  children?: ReactNode
}

export function FarmerTableToolbar<TData extends RowData>({
  table,
  preferences,
  search,
  onSearchChange,
  searchLabel,
  isLoading,
  children,
}: FarmerTableToolbarProps<TData>) {
  const { grouping } = table.state
  const groupedByFamily = grouping.length === 1 && grouping[0] === 'family'
  const shown = table.getFilteredRowModel().rows.length
  const total = table.getCoreRowModel().rows.length

  const toggleFamilyGrouping = () => {
    table.setGrouping(groupedByFamily ? [] : ['family'])
    table.setExpanded(groupedByFamily ? {} : true)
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
              ? `${formatNumber(total)} ${total === 1 ? 'farmer' : 'farmers'}`
              : `${formatNumber(shown)} of ${formatNumber(total)} farmers`}
          </span>
        )}
        <Button
          variant={groupedByFamily ? 'secondary' : 'outline'}
          aria-pressed={groupedByFamily}
          onClick={toggleFamilyGrouping}
        >
          <ListTree data-icon="inline-start" />
          {groupedByFamily ? 'Ungroup' : 'Group by family'}
        </Button>
        <ViewFiltersSheet table={table} preferences={preferences} />
      </div>
    </div>
  )
}
