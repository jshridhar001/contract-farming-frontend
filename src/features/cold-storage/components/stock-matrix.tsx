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
import type { FacilityStock } from '../api/types'
import { groupStocks, totalsOf, type StockMeasure } from '../lib/summary'

const NUMBER_CELL = 'px-4 text-right font-secondary tabular-nums'

/** Stronger tint for more bags, light enough for the number to stay readable. */
const tint = (bags: number, most: number) =>
  bags > 0
    ? `color-mix(in oklab, var(--chart-3) ${Math.round(4 + (bags / most) * 20)}%, transparent)`
    : undefined

type StockMatrixProps = {
  stocks: FacilityStock[]
  measure: StockMeasure
}

/** Bags with varieties down the side and seed sizes along the top. */
export function StockMatrix({ stocks, measure }: StockMatrixProps) {
  const sizes = groupStocks(stocks, 'seedSize')
  const rows = groupStocks(stocks, 'variety').map((variety) => ({
    ...variety,
    /** `null` where the variety was never loaded in that size. */
    cells: sizes.map(({ record }) => {
      const matching = variety.stocks.filter(({ seedSize }) => seedSize.id === record.id)
      return { sizeId: record.id, bags: matching.length > 0 ? totalsOf(matching)[measure] : null }
    }),
  }))
  const most = Math.max(1, ...rows.flatMap(({ cells }) => cells.map(({ bags }) => bags ?? 0)))

  return (
    <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50 hover:bg-muted/50">
            <TableHead className="px-4">Variety</TableHead>
            {sizes.map(({ record }) => (
              <TableHead key={record.id} className="px-4 text-right whitespace-nowrap">
                {record.name}
              </TableHead>
            ))}
            <TableHead className="border-l px-4 text-right">Total</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map(({ record, cells, totals }) => (
            <TableRow key={record.id} className="hover:bg-transparent">
              <TableHead scope="row" className="px-4 font-medium">
                {record.name}
              </TableHead>
              {cells.map(({ sizeId, bags }) => (
                <TableCell
                  key={sizeId}
                  className={cn(NUMBER_CELL, !bags && 'text-muted-foreground')}
                  style={{ backgroundColor: tint(bags ?? 0, most) }}
                >
                  {bags === null ? (
                    <>
                      <span aria-hidden>–</span>
                      <span className="sr-only">Not stored</span>
                    </>
                  ) : (
                    formatNumber(bags)
                  )}
                </TableCell>
              ))}
              <TableCell className={cn(NUMBER_CELL, 'border-l font-semibold')}>
                {formatNumber(totals[measure])}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableHead scope="row" className="px-4 font-semibold">
              Total
            </TableHead>
            {sizes.map(({ record, totals }) => (
              <TableCell key={record.id} className={cn(NUMBER_CELL, 'font-semibold')}>
                {formatNumber(totals[measure])}
              </TableCell>
            ))}
            <TableCell className={cn(NUMBER_CELL, 'border-l font-semibold')}>
              {formatNumber(totalsOf(stocks)[measure])}
            </TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  )
}
