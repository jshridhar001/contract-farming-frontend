import { ChevronRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { formatNumber } from '@/lib/format'
import { cn } from '@/lib/utils'
import { groupStocks, percentOf, type StockGroup, type StockMeasure } from '../lib/summary'

const MEASURE_NOUNS: Record<StockMeasure, string> = {
  current: 'bags in store',
  initial: 'initial bags',
  removed: 'outgoing bags',
}

type FacilityCardProps = {
  group: StockGroup
  measure: StockMeasure
  onOpen: () => void
}

/** One cold storage's bags, by the chosen count. The whole card opens its details. */
export function FacilityCard({ group, measure, onOpen }: FacilityCardProps) {
  const { record, stocks, totals } = group
  const isEmptied = totals.current === 0
  const isOutgoing = measure === 'removed'
  const percent = percentOf(isOutgoing ? totals.removed : totals.current, totals.initial)

  return (
    <Card
      className={cn(
        'relative transition-shadow hover:ring-foreground/25 has-focus-visible:ring-3 has-focus-visible:ring-ring/50',
        isEmptied && 'bg-muted/40',
      )}
    >
      <CardContent className="flex flex-1 flex-col gap-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="min-w-0 font-heading text-base font-medium">
            <button
              type="button"
              className="text-left outline-none after:absolute after:inset-0 after:cursor-pointer"
              onClick={onOpen}
            >
              {record.name}
            </button>
          </h3>
          {isEmptied ? (
            <Badge variant="outline" className="text-muted-foreground">
              Emptied
            </Badge>
          ) : (
            <ChevronRight className="mt-1 size-4 shrink-0 text-muted-foreground" aria-hidden />
          )}
        </div>

        <div className="flex flex-col gap-2">
          <p className="flex items-baseline gap-1.5">
            <span
              className={cn(
                'font-secondary text-2xl font-semibold tracking-tight tabular-nums',
                totals[measure] === 0 && 'text-muted-foreground',
              )}
            >
              {formatNumber(totals[measure])}
            </span>
            <span className="text-sm text-muted-foreground">{MEASURE_NOUNS[measure]}</span>
          </p>
          <Progress
            value={percent}
            aria-label={`${record.name}: share of initial bags ${isOutgoing ? 'taken out' : 'left'}`}
          />
          <p className="text-xs text-muted-foreground tabular-nums">
            {percent}% {isOutgoing ? 'taken out' : 'left'} of {formatNumber(totals.initial)} initial
          </p>
        </div>

        <ul className="mt-auto flex flex-col gap-1.5 border-t pt-3">
          {groupStocks(stocks, 'variety').map((variety) => (
            <li
              key={variety.record.id}
              className="flex items-baseline justify-between gap-3 text-sm"
            >
              <span className="truncate text-muted-foreground">{variety.record.name}</span>
              <span
                className={cn(
                  'font-secondary font-medium tabular-nums',
                  variety.totals[measure] === 0 && 'font-normal text-muted-foreground',
                )}
              >
                {formatNumber(variety.totals[measure])}
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
