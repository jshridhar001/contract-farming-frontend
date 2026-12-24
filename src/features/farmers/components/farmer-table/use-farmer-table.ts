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
import { applyUpdater, useRememberedState } from '@/stores/view-state-store'
import { type ColumnPreferencesStore, readColumnPreferences } from './column-preferences'
import { farmerTableFeatures, type FarmerTableFeatures } from './table-features'

const NO_SORTING: SortingState = []
const NO_FILTERS: ColumnFiltersState = []
const NO_GROUPING: GroupingState = []
const NONE_EXPANDED: ExpandedState = {}
const DEFAULT_PAGE_SIZE = 10

type UseFarmerTableOptions<TData extends RowData> = {
  data: ReadonlyArray<TData>
  columns: ReadonlyArray<ColumnDef<FarmerTableFeatures, TData>>
  getRowId: (row: TData) => string
  /** Free-text search across every text column. */
  search: string
  preferences: ColumnPreferencesStore
  /** Names this table's remembered settings. Remount the table when it changes. */
  viewKey: string
}

export function useFarmerTable<TData extends RowData>({
  data,
  columns,
  getRowId,
  search,
  preferences,
  viewKey,
}: UseFarmerTableOptions<TData>) {
  const [defaultColumns] = useState(() => readColumnPreferences(preferences))
  const [sorting, setSorting] = useRememberedState(`${viewKey}:sorting`, NO_SORTING)
  const [columnFilters, setColumnFilters] = useRememberedState(`${viewKey}:filters`, NO_FILTERS)
  const [columnVisibility, setColumnVisibility] = useRememberedState<ColumnVisibilityState>(
    `${viewKey}:columnVisibility`,
    defaultColumns.columnVisibility,
  )
  const [columnOrder, setColumnOrder] = useRememberedState<ColumnOrderState>(
    `${viewKey}:columnOrder`,
    defaultColumns.columnOrder,
  )
  const [grouping, setGrouping] = useRememberedState(`${viewKey}:grouping`, NO_GROUPING)
  const [expanded, setExpanded] = useRememberedState(`${viewKey}:expanded`, NONE_EXPANDED)
  const [pageSize, setPageSize] = useRememberedState(`${viewKey}:pageSize`, DEFAULT_PAGE_SIZE)
  // Only the page size is remembered; the table always opens on its first page.
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize })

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
    onPaginationChange: (updater) => {
      setPagination(updater)
      setPageSize((current) => applyUpdater(updater, { pageIndex: 0, pageSize: current }).pageSize)
    },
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
