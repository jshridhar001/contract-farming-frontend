import { useState } from 'react'
import {
  type ColumnDef,
  type ColumnFiltersState,
  type ColumnOrderState,
  type ColumnVisibilityState,
  type ExpandedState,
  type GroupingState,
  type PaginationState,
  type RowData,
  type SortingState,
  useTable,
} from '@tanstack/react-table'
import { type ColumnPreferencesStore, readColumnPreferences } from './column-preferences'
import { farmerTableFeatures, type FarmerTableFeatures } from './table-features'

type UseFarmerTableOptions<TData extends RowData> = {
  data: ReadonlyArray<TData>
  columns: ReadonlyArray<ColumnDef<FarmerTableFeatures, TData>>
  getRowId: (row: TData) => string
  /** Free-text search across every text column. */
  search: string
  preferences: ColumnPreferencesStore
}

export function useFarmerTable<TData extends RowData>({
  data,
  columns,
  getRowId,
  search,
  preferences,
}: UseFarmerTableOptions<TData>) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>(
    () => readColumnPreferences(preferences).columnVisibility,
  )
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>(
    () => readColumnPreferences(preferences).columnOrder,
  )
  const [grouping, setGrouping] = useState<GroupingState>([])
  const [expanded, setExpanded] = useState<ExpandedState>({})
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 })

  return useTable({
    features: farmerTableFeatures,
    data,
    columns,
    getRowId,
    defaultColumn: {
      filterFn: 'selectedValues',
      // Group rows stay blank except for columns that set their own aggregation, e.g. a sum.
      aggregationFn: undefined,
    },
    globalFilterFn: 'includesString',
    groupedColumnMode: 'reorder',
    autoResetExpanded: false,
    paginateExpandedRows: false,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnOrderChange: setColumnOrder,
    onGroupingChange: setGrouping,
    onExpandedChange: setExpanded,
    onPaginationChange: setPagination,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      columnOrder,
      grouping,
      expanded,
      pagination,
      globalFilter: search,
    },
  })
}

export type FarmerTable<TData extends RowData> = ReturnType<typeof useFarmerTable<TData>>
