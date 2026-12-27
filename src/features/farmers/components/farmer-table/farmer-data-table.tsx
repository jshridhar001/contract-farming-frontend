import type { ReactNode } from 'react'
import type { RowData } from '@tanstack/react-table'
import { ChevronDown, Inbox } from 'lucide-react'
import { DataTableColumnHeader } from '@/components/shared/data-table/data-table-column-header'
import { DataTablePagination } from '@/components/shared/data-table/data-table-pagination'
import { PAGE_SIZE_OPTIONS } from '@/components/shared/data-table/page-size'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { formatNumber } from '@/lib/format'
import type { FarmerTable } from './use-farmer-table'

const CELL_CLASS = 'px-4 font-secondary whitespace-nowrap tabular-nums'

type FarmerDataTableProps<TData extends RowData> = {
  table: FarmerTable<TData>
  isLoading?: boolean
  emptyMessage?: ReactNode
  groupRowClassName?: string
}

/**
 * A farmer table that can be grouped: group rows fold their members under a header row.
 * A totals row appears when a visible column defines a `footer`.
 */
export function FarmerDataTable<TData extends RowData>({
  table,
  isLoading = false,
  emptyMessage = 'No records to show.',
  groupRowClassName,
}: FarmerDataTableProps<TData>) {
  const rows = table.getRowModel().rows
  const visibleColumns = table.getVisibleLeafColumns()
  const columnCount = visibleColumns.length
  const hasTotals =
    !isLoading &&
    rows.length > 0 &&
    visibleColumns.some((column) => column.columnDef.footer !== undefined)
  const rowCount = table.getRowCount()
  const { pageIndex, pageSize } = table.state.pagination
  const showPagination = !isLoading && rowCount > PAGE_SIZE_OPTIONS[0]

  return (
    <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id} className="bg-muted/50 hover:bg-muted/50">
              {headerGroup.headers.map((header) => {
                const align = header.column.columnDef.meta?.align ?? 'start'
                return (
                  <TableHead
                    key={header.id}
                    className={cn('px-4 whitespace-nowrap', align === 'end' && 'text-right')}
                  >
                    {header.isPlaceholder ? null : (
                      <DataTableColumnHeader
                        canSort={header.column.getCanSort()}
                        sorted={header.column.getIsSorted()}
                        align={align}
                        onToggleSort={header.column.getToggleSortingHandler()}
                      >
                        <table.FlexRender header={header} />
                      </DataTableColumnHeader>
                    )}
                  </TableHead>
                )
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: 5 }, (_, index) => (
              <TableRow key={index} className="hover:bg-transparent">
                {Array.from({ length: columnCount }, (_, cellIndex) => (
                  <TableCell key={cellIndex} className="px-4">
                    <Skeleton className="h-4 w-full max-w-32" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : rows.length === 0 ? (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={columnCount} className="h-32">
                <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                  <Inbox className="size-6" aria-hidden />
                  <span>{emptyMessage}</span>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            rows.map((row) => {
              const isGroup = row.getIsGrouped()
              return (
                <TableRow
                  key={row.id}
                  className={cn(
                    isGroup &&
                      (groupRowClassName ??
                        (row.depth === 0
                          ? 'bg-primary/12 hover:bg-primary/12'
                          : 'bg-primary/6 hover:bg-primary/6')),
                  )}
                >
                  {row.getVisibleCells().map((cell) => {
                    const alignEnd = cell.column.columnDef.meta?.align === 'end'
                    if (cell.getIsGrouped()) {
                      return (
                        <TableCell key={cell.id} className={CELL_CLASS}>
                          <div
                            className="flex items-center gap-2"
                            style={{ paddingInlineStart: row.depth * 16 }}
                          >
                            <Button
                              variant="ghost"
                              size="icon-xs"
                              aria-label={row.getIsExpanded() ? 'Collapse group' : 'Expand group'}
                              onClick={row.getToggleExpandedHandler()}
                            >
                              <ChevronDown
                                className={cn(
                                  'transition-transform',
                                  !row.getIsExpanded() && '-rotate-90',
                                )}
                              />
                            </Button>
                            <span className="font-medium">
                              <table.FlexRender cell={cell} />
                            </span>
                            <Badge variant="outline" className="tabular-nums">
                              {formatNumber(
                                row.getLeafRows().filter((leaf) => !leaf.getIsGrouped()).length,
                              )}
                            </Badge>
                          </div>
                        </TableCell>
                      )
                    }
                    if (cell.getIsPlaceholder() || (isGroup && !cell.getIsAggregated())) {
                      return <TableCell key={cell.id} className={CELL_CLASS} />
                    }
                    return (
                      <TableCell
                        key={cell.id}
                        className={cn(CELL_CLASS, alignEnd && 'text-right')}
                      >
                        <table.FlexRender cell={cell} />
                      </TableCell>
                    )
                  })}
                </TableRow>
              )
            })
          )}
        </TableBody>
        {hasTotals && (
          <TableFooter>
            {table.getFooterGroups().map((footerGroup) => {
              const labelId = footerGroup.headers.find(
                ({ column }) => column.columnDef.footer === undefined,
              )?.id
              return (
                <TableRow key={footerGroup.id}>
                  {footerGroup.headers.map((header) => (
                    <TableCell
                      key={header.id}
                      className={cn(
                        CELL_CLASS,
                        'font-semibold',
                        header.column.columnDef.meta?.align === 'end' && 'text-right',
                      )}
                    >
                      {header.id === labelId ? 'Total' : <table.FlexRender footer={header} />}
                    </TableCell>
                  ))}
                </TableRow>
              )
            })}
          </TableFooter>
        )}
      </Table>
      {showPagination && (
        <DataTablePagination
          pageIndex={pageIndex}
          pageSize={pageSize}
          pageCount={table.getPageCount()}
          rowCount={rowCount}
          canPrevious={table.getCanPreviousPage()}
          canNext={table.getCanNextPage()}
          onPrevious={() => table.previousPage()}
          onNext={() => table.nextPage()}
          onPageSizeChange={(size) => {
            table.setPageIndex(0)
            table.setPageSize(size)
          }}
        />
      )}
    </div>
  )
}
