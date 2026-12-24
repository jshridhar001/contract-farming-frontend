import type { LucideIcon } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import { MEASURES, type Quantity } from '../lib/summary'

const NOTHING_CONTRACTED: Quantity = { contracted: 0, requested: 0, remaining: 0 }

type QuantityCardProps = {
  label: string
  icon: LucideIcon
  quantity: Quantity | null
  format: (value: number) => string
  /** Requested is limited to the chosen dates, so it no longer adds up with remaining. */
  isDated: boolean
}

/** Contracted, requested and remaining in one unit, with how far the requests have come. */
export function QuantityCard({ label, icon: Icon, quantity, format, isDated }: QuantityCardProps) {
  const totals = quantity ?? NOTHING_CONTRACTED
  const percent =
    totals.contracted > 0 ? Math.round((totals.requested / totals.contracted) * 100) : 0

  return (
    <Card>
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-heading text-base font-medium">{label}</h2>
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="size-4" aria-hidden />
          </span>
        </div>
        <dl className="grid grid-cols-3 gap-3">
          {MEASURES.map((measure) => (
            <div key={measure.key} className="flex min-w-0 flex-col gap-1">
              <dt className="text-sm text-muted-foreground">{measure.label}</dt>
              <dd
                className={cn(
                  'font-secondary text-xl font-semibold tracking-tight tabular-nums sm:text-2xl',
                  measure.key === 'remaining' && 'text-primary',
                )}
              >
                {format(totals[measure.key])}
              </dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-col gap-2">
          <Progress value={percent} aria-label={`${label} requested`} />
          <p className="text-xs text-muted-foreground">
            {percent}% requested.{' '}
            {isDated
              ? 'Requested covers the chosen dates. Remaining is what is left today.'
              : 'Pending and approved requisitions count; rejected ones do not.'}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
