import type { LucideIcon } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import { DISPATCH_MEASURES, type DispatchQuantity } from '../lib/overview'

const NOTHING_APPROVED: DispatchQuantity = { approved: 0, delivered: 0, inTransit: 0, remaining: 0 }

type ProgressCardProps = {
  label: string
  icon: LucideIcon
  quantity: DispatchQuantity | null
  format: (value: number) => string
  /** Sent is limited to the chosen dates, so it no longer adds up with what is left. */
  isDated: boolean
}

/** Approved, sent and still to send in one unit, with how far the season has come. */
export function ProgressCard({ label, icon: Icon, quantity, format, isDated }: ProgressCardProps) {
  const totals = quantity ?? NOTHING_APPROVED
  const sent = totals.delivered + totals.inTransit
  // Whole bags can cover slightly more than the acres approved.
  const percent = totals.approved > 0 ? Math.min(100, Math.round((sent / totals.approved) * 100)) : 0

  return (
    <Card>
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-heading text-base font-medium">{label}</h2>
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="size-4" aria-hidden />
          </span>
        </div>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {DISPATCH_MEASURES.map((measure) => (
            <div key={measure.key} className="flex min-w-0 flex-col gap-1">
              <dt className="text-sm text-muted-foreground">{measure.label}</dt>
              <dd
                className={cn(
                  'font-secondary text-xl font-semibold tracking-tight tabular-nums',
                  measure.key === 'remaining' && 'text-primary',
                )}
              >
                {format(totals[measure.key])}
              </dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-col gap-2">
          <Progress value={percent} aria-label={`${label} sent`} />
          <p className="text-xs text-muted-foreground">
            {percent}% sent.{' '}
            {isDated
              ? 'Delivered and in transit cover the chosen dates. Awaiting is what is left today.'
              : 'Cancelled trucks do not count.'}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
