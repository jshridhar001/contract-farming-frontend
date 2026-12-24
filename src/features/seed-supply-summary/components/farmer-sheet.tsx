import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { formatDate, formatDecimal, formatNumber } from '@/lib/format'
import type { SeedDispatch } from '@/features/dispatch/api/types'
import { toLineRows } from '@/features/dispatch/lib/summary'
import type { FarmerSupply } from '../lib/summary'

type FarmerSheetProps = {
  supply: FarmerSupply | null
  dispatches: SeedDispatch[]
  onClose: () => void
}

const qty = (unit: 'acres' | 'bags', value: number) =>
  unit === 'acres' ? `${formatDecimal(value)} acres` : `${formatNumber(value)} bags`

export function FarmerSheet({ supply, dispatches, onClose }: FarmerSheetProps) {
  const lines = supply
    ? toLineRows(dispatches).filter(
        (line) => line.farmer.id === supply.farmer.id && line.status !== 'CANCELLED',
      )
    : []

  return (
    <Sheet
      open={supply !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <SheetContent
        side="right"
        className="gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-lg"
      >
        {supply && (
          <>
            <SheetHeader className="border-b pr-12">
              <SheetTitle>{supply.farmer.name}</SheetTitle>
              <SheetDescription>
                {supply.farmer.accountNumber} · {supply.farmer.station.name} · {supply.farmer.family.name}
              </SheetDescription>
            </SheetHeader>
            <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-4">
              <section className="flex flex-col gap-3">
                <h3 className="text-sm font-medium">Position</h3>
                <dl className="grid grid-cols-2 gap-3 text-sm">
                  {(['acres', 'bags'] as const).map((unit) => {
                    const position = supply[unit]
                    return (
                      <div key={unit} className="rounded-xl border p-3">
                        <dt className="text-muted-foreground capitalize">{unit}</dt>
                        <dd className="mt-2 flex flex-col gap-1 font-secondary tabular-nums">
                          {position ? (
                            <>
                              <span>Contracted {qty(unit, position.contracted)}</span>
                              <span>Requested {qty(unit, position.requested)}</span>
                              <span>Dispatched {qty(unit, position.dispatched)}</span>
                              <span>Net {qty(unit, position.net)}</span>
                              <span>Awaiting {qty(unit, position.awaiting)}</span>
                            </>
                          ) : (
                            <span className="text-muted-foreground">No contract</span>
                          )}
                        </dd>
                      </div>
                    )
                  })}
                </dl>
              </section>

              <section className="flex flex-col gap-3">
                <h3 className="text-sm font-medium">Contracts</h3>
                <ul className="flex flex-col divide-y overflow-hidden rounded-xl border">
                  {supply.contracts.map((contract) => (
                    <li key={contract.id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                      <span>
                        {contract.variety.name} {contract.seedSize.name}
                      </span>
                      <span className="font-secondary tabular-nums">
                        {contract.unit === 'ACRES'
                          ? `${formatDecimal(contract.contracted)} acres`
                          : `${formatNumber(contract.contracted)} bags`}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="flex flex-col gap-3">
                <h3 className="text-sm font-medium">Requisitions</h3>
                {supply.requisitions.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No requisitions this season.</p>
                ) : (
                  <ul className="flex flex-col divide-y overflow-hidden rounded-xl border">
                    {supply.requisitions.map((requisition) => (
                      <li
                        key={requisition.id}
                        className="flex items-center justify-between gap-3 px-3 py-2 text-sm"
                      >
                        <span>
                          {requisition.variety.name} {requisition.seedSize?.name ?? 'No seed size'}
                          <span className="block text-xs text-muted-foreground">
                            {requisition.status === 'PENDING' ? 'Pending' : 'Approved'} ·{' '}
                            {formatDate(requisition.requestedDeliveryDate)}
                          </span>
                        </span>
                        <span className="font-secondary tabular-nums">
                          {requisition.unit === 'ACRES'
                            ? `${formatDecimal(requisition.requested)} acres`
                            : `${formatNumber(requisition.requested)} bags`}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="flex flex-col gap-3">
                <h3 className="text-sm font-medium">Dispatched</h3>
                {lines.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No seed sent yet.</p>
                ) : (
                  <ul className="flex flex-col divide-y overflow-hidden rounded-xl border">
                    {lines.map((line) => (
                      <li key={line.id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                        <span>
                          {line.variety.name} {line.seedSize.name} · {line.dispatch.truckNumber}
                        </span>
                        <span className="font-secondary tabular-nums">{formatNumber(line.bags)} bags</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="flex flex-col gap-3">
                <h3 className="text-sm font-medium">Stock transfers</h3>
                {supply.transfers.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No transfers after dispatch.</p>
                ) : (
                  <ul className="flex flex-col divide-y overflow-hidden rounded-xl border">
                    {supply.transfers.flatMap((transfer) => {
                      const incoming = transfer.toFarmer.id === supply.farmer.id
                      return transfer.lines.map((line) => (
                        <li
                          key={line.id}
                          className="flex items-center justify-between gap-3 px-3 py-2 text-sm"
                        >
                          <span>
                            {incoming ? 'From' : 'To'}{' '}
                            {incoming ? transfer.fromFarmer.name : transfer.toFarmer.name}
                            <span className="block text-xs text-muted-foreground">
                              {line.variety.name} {line.seedSize.name}
                            </span>
                          </span>
                          <span className="font-secondary tabular-nums">
                            {incoming ? '+' : '−'}
                            {formatNumber(line.bags)} bags
                          </span>
                        </li>
                      ))
                    })}
                  </ul>
                )}
              </section>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
