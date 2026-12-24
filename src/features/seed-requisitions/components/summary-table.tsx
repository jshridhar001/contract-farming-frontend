import { Inbox } from 'lucide-react'
import { DataTableColumnHeader } from '@/components/shared/data-table/data-table-column-header'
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
import {
  UNITS,
  type SummaryRow,
  type SummarySort,
  type UnitKey,
  type UnitTotals,
} from '../lib/summary'

type MeasureColumn<M extends string> = { key: M; label: string }

/** Separates the acres columns from the bags columns. */
const unitEdge = (index: number) => index === 0 && 'border-l'

/** Four columns per unit only fit next to the sidebar with less space between them. */
const cellPadding = (measureCount: number) => (measureCount > 3 ? 'px-2' : 'px-4')

function QuantityCells<M extends string>({
  measures,
  totals,
  missingLabel,
  note,
}: {
  measures: ReadonlyArray<MeasureColumn<M>>
  totals: UnitTotals<M>
  missingLabel: string
  note?: (unit: UnitKey, measure: M) => string | null
}) {
  return UNITS.map((unit) =>
    measures.map(({ key }, index) => {
      const quantity = totals[unit.key]
      const extra = quantity ? note?.(unit.key, key) : null
      return (
        <TableCell
          key={`${unit.key}.${key}`}
          className={cn(
            'text-right font-secondary tabular-nums',
            cellPadding(measures.length),
            unitEdge(index),
            index === measures.length - 1 && 'font-semibold',
          )}
        >
          {quantity ? (
            <span className="flex flex-col items-end gap-0.5">
              <span>{unit.format(quantity[key])}</span>
              {extra && <span className="text-xs font-normal text-muted-foreground">{extra}</span>}
            </span>
          ) : (
            <span className="font-normal text-muted-foreground">
              <span aria-hidden>–</span>
              <span className="sr-only">
                {missingLabel} in {unit.key}
              </span>
            </span>
          )}
        </TableCell>
      )
    }),
  )
}

type SummaryTableProps<M extends string> = {
  /** Columns shown for each unit. The last one is what is left, and stands out. */
  measures: ReadonlyArray<MeasureColumn<M>>
  groupLabel: string
  /** Read out for a unit the row has nothing in: "No contract" in acres. */
  missingLabel: string
  groups: ReadonlyArray<SummaryRow<M>>
  totals: UnitTotals<M>
  sort: SummarySort<M>
  onSortChange: (sort: SummarySort<M>) => void
  emptyMessage: string
  /** Optional second line under a number, such as bags still to load. */
  note?: (group: SummaryRow<M> | null, unit: UnitKey, measure: M) => string | null
}

export function SummaryTable<M extends string>({
  measures,
  groupLabel,
  missingLabel,
  groups,
  totals,
  sort,
  onSortChange,
  emptyMessage,
  note,
}: SummaryTableProps<M>) {
  const ariaSort = (key: SummarySort<M>['key']) => {
    if (sort.key !== key) return undefined
    return sort.direction === 'asc' ? 'ascending' : 'descending'
  }

  const sortButton = (key: SummarySort<M>['key'], label: string, align: 'start' | 'end') => (
    <DataTableColumnHeader
      canSort
      align={align}
      sorted={sort.key === key && sort.direction}
      onToggleSort={() => {
        // Names read best A to Z first, numbers largest first.
        const first = key === 'label' ? 'asc' : 'desc'
        const flipped = sort.direction === 'asc' ? 'desc' : 'asc'
        onSortChange({ key, direction: sort.key === key ? flipped : first })
      }}
    >
      {label}
    </DataTableColumnHeader>
  )

  return (
    <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50 hover:bg-muted/50">
            <TableHead rowSpan={2} aria-sort={ariaSort('label')} className="px-4">
              {sortButton('label', groupLabel, 'start')}
            </TableHead>
            {UNITS.map(({ key, label }) => (
              <TableHead
                key={key}
                colSpan={measures.length}
                scope="colgroup"
                className="border-l px-4 text-center"
              >
                {label}
              </TableHead>
            ))}
          </TableRow>
          <TableRow className="bg-muted/50 hover:bg-muted/50">
            {UNITS.map((unit) =>
              measures.map(({ key, label }, index) => (
                <TableHead
                  key={`${unit.key}.${key}`}
                  aria-sort={ariaSort(`${unit.key}.${key}`)}
                  className={cn('text-right', cellPadding(measures.length), unitEdge(index))}
                >
                  {sortButton(`${unit.key}.${key}`, label, 'end')}
                </TableHead>
              )),
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {groups.length === 0 && (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={1 + UNITS.length * measures.length} className="h-32">
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <Inbox className="size-6" aria-hidden />
                  {emptyMessage}
                </div>
              </TableCell>
            </TableRow>
          )}
          {groups.map((group) => (
            <TableRow key={group.id}>
              <TableCell className="px-4">
                <div className="flex flex-col">
                  <span className="font-medium">{group.label}</span>
                  {group.hint && (
                    <span className="text-xs text-muted-foreground">{group.hint}</span>
                  )}
                </div>
              </TableCell>
              <QuantityCells
                measures={measures}
                totals={group.totals}
                missingLabel={missingLabel}
                note={note ? (unit, measure) => note(group, unit, measure) : undefined}
              />
            </TableRow>
          ))}
        </TableBody>
        {groups.length > 0 && (
          <TableFooter>
            <TableRow>
              <TableCell className="px-4 font-semibold">Total</TableCell>
              <QuantityCells
                measures={measures}
                totals={totals}
                missingLabel={missingLabel}
                note={note ? (unit, measure) => note(null, unit, measure) : undefined}
              />
            </TableRow>
          </TableFooter>
        )}
      </Table>
    </div>
  )
}
