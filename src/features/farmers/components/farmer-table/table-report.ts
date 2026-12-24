import type { RowData } from '@tanstack/react-table'
import type { ExcelCellValue, ExcelReportRow, ExcelReportSnapshot } from '@/lib/excel-report'
import type { FarmerTable } from './use-farmer-table'
import { formatFacetLabel, getColumnLabel } from './view-filters/helpers'

type TableRow<TData extends RowData> = ReturnType<
  FarmerTable<TData>['getRowModel']
>['rows'][number]

type ExportColumn<TData extends RowData> = ReturnType<
  FarmerTable<TData>['getVisibleLeafColumns']
>[number]

export type TableReportOptions = {
  title: string
  season: string
  fileName: string
  extraFilters?: ReadonlyArray<string>
}

/** Nested grouping puts group rows in `getLeafRows`; only data rows belong in the count. */
const dataLeaves = <TData extends RowData>(row: TableRow<TData>) =>
  row.getLeafRows().filter((leaf) => !leaf.getIsGrouped())

const leafOriginals = <TData extends RowData>(row: TableRow<TData>) =>
  dataLeaves(row).map((leaf) => leaf.original)

const allDataRows = <TData extends RowData>(
  rows: ReadonlyArray<TableRow<TData>>,
): TableRow<TData>[] =>
  rows.flatMap((row) => (row.getIsGrouped() ? allDataRows(row.subRows) : [row]))

const groupLabel = <TData extends RowData>(table: FarmerTable<TData>, row: TableRow<TData>) => {
  const columnId = row.groupingColumnId
  const column = columnId ? table.getColumn(columnId) : undefined
  const value = row.groupingValue ?? (columnId ? row.getGroupingValue(columnId) : undefined)
  const label = column ? formatFacetLabel(column, value) : String(value ?? '')
  return `${label} (${dataLeaves(row).length})`
}

const exportValue = (value: unknown, format?: (value: unknown) => string): ExcelCellValue => {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (value === null || value === undefined || value === '') return null
  if (format) {
    const label = format(value)
    return label === 'Blank' ? null : label
  }
  return typeof value === 'string' ? value : String(value)
}

const groupValue = <TData extends RowData>(
  column: ExportColumn<TData>,
  row: TableRow<TData>,
): ExcelCellValue => {
  const groupExportValue = column.columnDef.meta?.groupExportValue
  if (groupExportValue) {
    const value = groupExportValue(leafOriginals(row))
    return typeof value === 'number' || typeof value === 'string' ? value : null
  }
  if (column.columnDef.aggregationFn === undefined) return null
  return exportValue(row.getValue(column.id))
}

const groupReportRow = <TData extends RowData>(
  table: FarmerTable<TData>,
  columns: ReadonlyArray<ExportColumn<TData>>,
  row: TableRow<TData>,
): ExcelReportRow => {
  const label = groupLabel(table, row)
  const groupingVisible = columns.some((column) => column.id === row.groupingColumnId)

  return {
    kind: row.depth === 0 ? 'group' : 'subgroup',
    values: columns.map((column, index) => {
      const isLabelColumn = groupingVisible ? column.id === row.groupingColumnId : index === 0
      if (isLabelColumn) return label
      return groupValue(column, row)
    }),
  }
}

const detailReportRow = <TData extends RowData>(
  table: FarmerTable<TData>,
  columns: ReadonlyArray<ExportColumn<TData>>,
  row: TableRow<TData>,
): ExcelReportRow => {
  const groupingIds = new Set(table.state.grouping)
  return {
    kind: 'detail',
    values: columns.map((column) => {
      if (groupingIds.has(column.id)) return null
      return exportValue(row.getValue(column.id), column.columnDef.meta?.filterValueFormatter)
    }),
  }
}

const reportBody = <TData extends RowData>(
  table: FarmerTable<TData>,
  columns: ReadonlyArray<ExportColumn<TData>>,
  rows: ReadonlyArray<TableRow<TData>>,
): ExcelReportRow[] =>
  rows.flatMap((row) =>
    row.getIsGrouped()
      ? [groupReportRow(table, columns, row), ...reportBody(table, columns, row.subRows)]
      : [detailReportRow(table, columns, row)],
  )

const totalsRow = <TData extends RowData>(
  columns: ReadonlyArray<ExportColumn<TData>>,
  leaves: ReadonlyArray<TableRow<TData>>,
): ExcelReportRow | null => {
  const originals = leaves.map((leaf) => leaf.original)
  const values = columns.map((column, index) => {
    if (index === 0) return 'Total'
    const groupExportValue = column.columnDef.meta?.groupExportValue
    if (groupExportValue) {
      const value = groupExportValue(originals)
      return typeof value === 'number' || typeof value === 'string' ? value : null
    }
    if (column.columnDef.aggregationFn === undefined && column.columnDef.footer === undefined) {
      return null
    }
    const numbers = leaves
      .map((leaf) => leaf.getValue(column.id))
      .filter((value): value is number => typeof value === 'number' && Number.isFinite(value))
    if (numbers.length === 0) return null
    return numbers.reduce((sum, value) => sum + value, 0)
  })

  return values.some((value, index) => index > 0 && value !== null)
    ? { kind: 'totals', values }
    : null
}

export function tableFilterLines<TData extends RowData>(
  table: FarmerTable<TData>,
  extraFilters: ReadonlyArray<string> = [],
) {
  const lines = [...extraFilters]
  const { columnFilters, globalFilter, grouping, sorting } = table.state

  for (const filter of columnFilters) {
    if (!Array.isArray(filter.value) || filter.value.length === 0) continue
    const column = table.getColumn(filter.id)
    const label = column ? getColumnLabel(column) : filter.id
    const values = filter.value
      .map((value) => (column ? formatFacetLabel(column, value) : String(value)))
      .join(', ')
    lines.push(`${label}: ${values}`)
  }

  if (typeof globalFilter === 'string' && globalFilter.trim()) {
    lines.push(`Search: ${globalFilter.trim()}`)
  }

  if (grouping.length > 0) {
    const groupLabels = grouping.map((columnId) => {
      const column = table.getColumn(columnId)
      return column ? getColumnLabel(column) : columnId
    })
    lines.push(`Grouped by: ${groupLabels.join(' → ')}`)
  }

  if (sorting.length > 0) {
    const sortLabels = sorting.map((sort) => {
      const column = table.getColumn(sort.id)
      const label = column ? getColumnLabel(column) : sort.id
      return `${label} (${sort.desc ? 'descending' : 'ascending'})`
    })
    lines.push(`Sorted by: ${sortLabels.join(', ')}`)
  }

  return lines
}

/** The visible columns of every row that matches the search and filters, across all pages. */
export function tableReportSnapshot<TData extends RowData>(
  table: FarmerTable<TData>,
  options: TableReportOptions,
): ExcelReportSnapshot {
  const columns = table.getVisibleLeafColumns().filter((column) => column.accessorFn !== undefined)
  const sortedRows = table.getSortedRowModel().rows
  const leaves = allDataRows(sortedRows)
  const rows = reportBody(table, columns, sortedRows)
  const totals = totalsRow(columns, leaves)
  if (totals) rows.push(totals)

  return {
    title: options.title,
    subtitle: 'This report follows the current search, filters, columns, sorting and grouping.',
    season: `Season ${options.season}`,
    fileName: options.fileName,
    headers: columns.map(getColumnLabel),
    rows,
    filterLines: tableFilterLines(table, options.extraFilters),
    metaLines: [
      `${leaves.length.toLocaleString('en-IN')} ${leaves.length === 1 ? 'row' : 'rows'}`,
      `${columns.length} columns`,
    ],
  }
}
