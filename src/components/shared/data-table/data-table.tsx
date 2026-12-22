import type { ReactNode } from 'react'
import type { ColumnDef, RowData } from '@tanstack/react-table'
import { Inbox } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { DataTableColumnHeader } from './data-table-column-header'
import { DataTablePagination } from './data-table-pagination'
import { PAGE_SIZE_OPTIONS } from './page-size'
import { useAppTable, type DataTableFeatures } from './table-hook'

function withCurrentSize(options: ReadonlyArray<number>, current: number) {
  return options.includes(current) ? options : [...options, current].toSorted((a, b) => a - b)
}

type DataTableProps<TData extends RowData> = {
  columns: ReadonlyArray<ColumnDef<DataTableFeatures, TData>>
  data: ReadonlyArray<TData>
  getRowId?: (row: TData) => string
  pageSize?: number
  isLoading?: boolean
  emptyMessage?: ReactNode
}

export function DataTable<TData extends RowData>({
  columns,
  data,
  getRowId,
  pageSize: clientPageSize = 10,
  isLoading = false,
  emptyMessage = 'No records to show.',
}: DataTableProps<TData>) {
  const table = useAppTable({
    columns,
    data,
    getRowId,
    initialState: { pagination: { pageIndex: 0, pageSize: clientPageSize } },
  })

  const rows = table.getRowModel().rows
  const columnCount = columns.length
  const rowCount = table.getRowCount()
  const pageSize = table.state.pagination.pageSize
  const showPagination = !isLoading && rowCount > Math.min(clientPageSize, PAGE_SIZE_OPTIONS[0])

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
                    className={cn('px-4', align === 'end' && 'text-right')}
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
            Array.from({ length: Math.min(pageSize, 5) }, (_, index) => (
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
            rows.map((row) => (
              <TableRow key={row.id}>
                {row.getAllCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(
                      'px-4 font-secondary tabular-nums',
                      cell.column.columnDef.meta?.align === 'end' && 'text-right',
                    )}
                  >
                    <table.FlexRender cell={cell} />
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      {showPagination && (
        <DataTablePagination
          pageIndex={table.state.pagination.pageIndex}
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
          pageSizeOptions={withCurrentSize(PAGE_SIZE_OPTIONS, clientPageSize)}
        />
      )}
    </div>
  )
}
