import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatNumber } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { StockTransferLine } from '../api/types'
import { sentStockMatrix } from '../lib/summary'

const NUMBER_CELL = 'px-3 text-right font-secondary tabular-nums'

/** Stronger tint for more bags, light enough for the number to stay readable. */
const tint = (bags: number, most: number) =>
  bags > 0
    ? `color-mix(in oklab, var(--chart-3) ${Math.round(4 + (bags / most) * 20)}%, transparent)`
    : undefined

/** Bags this transfer sent, with varieties down the side and seed sizes along the top. */
export function SentStockMatrix({ lines }: { lines: ReadonlyArray<StockTransferLine> }) {
  const matrix = sentStockMatrix(lines)
  const most = Math.max(1, ...matrix.rows.flatMap((row) => row.cells.map((bags) => bags ?? 0)))

  return (
    <div className="overflow-hidden rounded-lg ring-1 ring-foreground/10">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50 hover:bg-muted/50">
            <TableHead className="px-3">Variety</TableHead>
            {matrix.sizes.map((size) => (
              <TableHead key={size.id} className="px-3 text-right whitespace-nowrap">
                {size.name}
              </TableHead>
            ))}
            <TableHead className="border-l px-3 text-right">Total</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {matrix.rows.map((row) => (
            <TableRow key={row.variety.id} className="hover:bg-transparent">
              <TableHead scope="row" className="px-3 font-medium">
                {row.variety.name}
              </TableHead>
              {row.cells.map((bags, index) => (
                <TableCell
                  key={matrix.sizes[index]?.id}
                  className={cn(NUMBER_CELL, !bags && 'text-muted-foreground')}
                  style={{ backgroundColor: tint(bags ?? 0, most) }}
                >
                  {bags === null ? (
                    <>
                      <span aria-hidden>–</span>
                      <span className="sr-only">Not sent</span>
                    </>
                  ) : (
                    formatNumber(bags)
                  )}
                </TableCell>
              ))}
              <TableCell className={cn(NUMBER_CELL, 'border-l font-semibold')}>
                {formatNumber(row.total)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableHead scope="row" className="px-3 font-semibold">
              Total
            </TableHead>
            {matrix.sizeTotals.map((bags, index) => (
              <TableCell key={matrix.sizes[index]?.id} className={cn(NUMBER_CELL, 'font-semibold')}>
                {formatNumber(bags)}
              </TableCell>
            ))}
            <TableCell className={cn(NUMBER_CELL, 'border-l font-semibold')}>
              {formatNumber(matrix.total)}
            </TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  )
}
