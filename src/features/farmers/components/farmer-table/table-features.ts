import {
  aggregationFn_sum,
  columnFacetingFeature,
  columnFilteringFeature,
  columnGroupingFeature,
  columnOrderingFeature,
  columnVisibilityFeature,
  createExpandedRowModel,
  createFacetedRowModel,
  createFacetedUniqueValues,
  createFilteredRowModel,
  createGroupedRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  globalFilteringFeature,
  metaHelper,
  rowAggregationFeature,
  rowExpandingFeature,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_text,
  tableFeatures,
} from '@tanstack/react-table'
import { selectedValuesFilterFn } from './filter-fns'

export type FarmerColumnMeta = {
  /** Name of the column in the view filters sheet. */
  filterLabel?: string
  /** Turns a raw cell value into the label of its filter option. */
  filterValueFormatter?: (value: unknown) => string
  /** `end` right-aligns the header and cells; use it for numeric columns. */
  align?: 'start' | 'end'
  /**
   * Group-row export value when the on-screen total is not the default aggregation,
   * for example a sum that leaves cancelled rows out.
   */
  groupExportValue?: (leafRows: ReadonlyArray<unknown>) => string | number | null
}

export const farmerTableFeatures = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  columnFacetingFeature,
  columnVisibilityFeature,
  columnOrderingFeature,
  columnGroupingFeature,
  rowAggregationFeature,
  rowExpandingFeature,
  rowSortingFeature,
  rowPaginationFeature,
  columnMeta: metaHelper<FarmerColumnMeta>(),
  filteredRowModel: createFilteredRowModel(),
  facetedRowModel: createFacetedRowModel(),
  facetedUniqueValues: createFacetedUniqueValues(),
  groupedRowModel: createGroupedRowModel(),
  expandedRowModel: createExpandedRowModel(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  filterFns: {
    selectedValues: selectedValuesFilterFn,
    includesString: filterFn_includesString,
  },
  sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic, text: sortFn_text },
  aggregationFns: { sum: aggregationFn_sum },
})

export type FarmerTableFeatures = typeof farmerTableFeatures
