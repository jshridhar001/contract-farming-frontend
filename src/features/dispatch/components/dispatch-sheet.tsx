import { StatusBadge } from '@/components/shared/status-badge'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { formatDate, formatNumber } from '@/lib/format'
import type { SeedDispatch } from '../api/types'
import { bagsOf, DISPATCH_STATUS_LABELS, groupByFarmer } from '../lib/summary'

type DispatchSheetProps = {
  /** `null` while closed. */
  dispatch: SeedDispatch | null
  onClose: () => void
}

export function DispatchSheet({ dispatch, onClose }: DispatchSheetProps) {
  return (
    <Sheet
      open={dispatch !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <SheetContent
        side="right"
        className="gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-lg"
      >
        {dispatch && <DispatchDetails dispatch={dispatch} />}
      </SheetContent>
    </Sheet>
  )
}

const weight = (value: number | null) => (value === null ? null : `${formatNumber(value)} kg`)

function DispatchDetails({ dispatch }: { dispatch: SeedDispatch }) {
  const loads = groupByFarmer(dispatch.lines)
  const transport = [
    { label: 'Gate pass', value: dispatch.gatePassNumber },
    { label: 'Weight slip', value: dispatch.weightSlipNumber },
    { label: 'Driver mobile', value: dispatch.driverMobileNumber },
    { label: 'Gross weight', value: weight(dispatch.grossWeightKg) },
    { label: 'Tare weight', value: weight(dispatch.tareWeightKg) },
    { label: 'Net weight', value: weight(dispatch.netWeightKg) },
  ]

  return (
    <>
      <SheetHeader className="border-b pr-12">
        <div className="flex flex-wrap items-center gap-2">
          <SheetTitle>{dispatch.truckNumber}</SheetTitle>
          <StatusBadge status={dispatch.status} label={DISPATCH_STATUS_LABELS[dispatch.status]} />
        </div>
        <SheetDescription>
          {formatDate(dispatch.dispatchDate)} · To {dispatch.toLocation}
        </SheetDescription>
      </SheetHeader>

      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-4">
        <section className="flex flex-col gap-3">
          <h3 className="text-sm font-medium">Transport</h3>
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {transport.map(({ label, value }) => (
              <div key={label} className="flex min-w-0 flex-col gap-0.5 text-sm">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-secondary font-medium wrap-break-word tabular-nums">
                  {value ?? <span className="font-normal text-muted-foreground">Not recorded</span>}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="flex flex-col gap-3">
          <h3 className="text-sm font-medium">Load</h3>
          <div className="flex flex-col divide-y overflow-hidden rounded-xl border">
            {loads.map(({ farmer, lines }) => (
              <div key={farmer.id} className="flex flex-col gap-3 p-3">
                <div className="flex items-baseline justify-between gap-3">
                  <div className="flex min-w-0 flex-col">
                    <span className="font-medium wrap-break-word">{farmer.name}</span>
                    <span className="text-xs text-muted-foreground">
                      Account {farmer.accountNumber} · {farmer.station.name}
                    </span>
                  </div>
                  <span className="shrink-0 font-secondary font-semibold tabular-nums">
                    {formatNumber(bagsOf(lines))} bags
                  </span>
                </div>
                <ul className="flex flex-col gap-2 border-l-2 pl-3 text-sm">
                  {lines.map((line) => (
                    <li key={line.id} className="flex items-baseline justify-between gap-3">
                      <div className="flex min-w-0 flex-col">
                        <span>
                          {line.variety.name} {line.seedSize.name} · {line.generation.name}
                        </span>
                        <span className="text-xs text-muted-foreground">{line.facility.name}</span>
                      </div>
                      <span className="shrink-0 font-secondary tabular-nums">
                        {formatNumber(line.bags)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="flex items-baseline justify-between gap-3 bg-muted/50 p-3 font-semibold">
              <span>Total</span>
              <span className="font-secondary tabular-nums">
                {formatNumber(bagsOf(dispatch.lines))} bags
              </span>
            </div>
          </div>
        </section>

        {dispatch.remarks && (
          <section className="flex flex-col gap-2">
            <h3 className="text-sm font-medium">Remarks</h3>
            <p className="text-sm wrap-break-word text-muted-foreground">{dispatch.remarks}</p>
          </section>
        )}
      </div>
    </>
  )
}
