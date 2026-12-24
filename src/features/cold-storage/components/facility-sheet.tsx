import { PackageMinus } from 'lucide-react'
import { StatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { formatDate, formatNumber } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { FacilityStock, NikasiGatePass } from '../api/types'
import { compareNames, percentOf, stockLabel, totalsOf } from '../lib/summary'
import type { NikasiPreset } from './nikasi-form-sheet'

const RECENT_PASSES = 6

type FacilitySheetProps = {
  /** `null` while closed. */
  facilityId: string | null
  season: Season
  /** Every line and pass of the season; the overview filters do not apply here. */
  stocks: FacilityStock[]
  passes: NikasiGatePass[]
  onClose: () => void
  onNewNikasi: (preset: NikasiPreset) => void
}

export function FacilitySheet({ facilityId, onClose, ...detailsProps }: FacilitySheetProps) {
  return (
    <Sheet
      open={facilityId !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <SheetContent
        side="right"
        className="gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-lg"
      >
        {facilityId && <FacilityDetails facilityId={facilityId} {...detailsProps} />}
      </SheetContent>
    </Sheet>
  )
}

function FacilityDetails({
  facilityId,
  season,
  stocks,
  passes,
  onNewNikasi,
}: Omit<FacilitySheetProps, 'facilityId' | 'onClose'> & { facilityId: string }) {
  const lines = stocks
    .filter(({ facility }) => facility.id === facilityId)
    .sort((a, b) => compareNames(a.variety, b.variety) || compareNames(a.seedSize, b.seedSize))
  const ownPasses = passes.filter(({ facility }) => facility.id === facilityId)
  const totals = totalsOf(lines)

  return (
    <>
      <SheetHeader className="border-b pr-12">
        <SheetTitle>{lines[0]?.facility.name}</SheetTitle>
        <SheetDescription className="tabular-nums">
          {formatNumber(totals.current)} of {formatNumber(totals.initial)} bags in store, season{' '}
          {season.name}
        </SheetDescription>
      </SheetHeader>

      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-4">
        <section className="flex flex-col gap-3">
          <h3 className="text-sm font-medium">Stock lines</h3>
          <ul className="flex flex-col divide-y rounded-xl border">
            {lines.map((stock) => (
              <li key={stock.id} className="flex flex-col gap-2 p-3">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0 truncate font-medium">{stockLabel(stock)}</span>
                  <span className="shrink-0 font-secondary tabular-nums">
                    <span className="font-semibold">{formatNumber(stock.currentBags)}</span>
                    <span className="text-muted-foreground">
                      {' '}
                      / {formatNumber(stock.initialBags)}
                    </span>
                  </span>
                </div>
                <Progress
                  value={percentOf(stock.currentBags, stock.initialBags)}
                  aria-label={`${stockLabel(stock)}: share of loaded bags left`}
                />
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col gap-3">
          <h3 className="text-sm font-medium">Recent gate passes</h3>
          {ownPasses.length === 0 ? (
            <p className="rounded-xl border border-dashed px-3 py-6 text-center text-sm text-muted-foreground">
              Nothing has been taken out yet.
            </p>
          ) : (
            <ul className="flex flex-col divide-y">
              {ownPasses.slice(0, RECENT_PASSES).map((pass) => {
                const isCancelled = pass.status === 'CANCELLED'
                return (
                  <li key={pass.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate">{stockLabel(pass)}</span>
                      <span className="text-xs text-muted-foreground">
                        {formatDate(pass.gatePassDate)}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {isCancelled && <StatusBadge status="CANCELLED" />}
                      <span
                        className={cn(
                          'font-secondary font-medium tabular-nums',
                          isCancelled && 'text-muted-foreground line-through',
                        )}
                      >
                        {formatNumber(pass.bags)} bags
                      </span>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>

      <SheetFooter className="mt-0 border-t sm:flex-row sm:justify-end">
        <Button
          disabled={!season.isActive || totals.current === 0}
          onClick={() => onNewNikasi({ facilityId })}
        >
          <PackageMinus aria-hidden />
          New nikasi
        </Button>
      </SheetFooter>
    </>
  )
}
