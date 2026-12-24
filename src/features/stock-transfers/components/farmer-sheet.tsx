import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import type { StockTransfer } from '../api/types'
import type { ContractFarmer } from '@/features/seed-contracts/api/types'
import { formatDate, formatNumber } from '@/lib/format'
import { linesSentByFarmer, transfersSentByFarmer } from '../lib/summary'
import { SentStockMatrix } from './sent-stock-matrix'

type FarmerSheetProps = {
  farmer: ContractFarmer | null
  transfers: StockTransfer[]
  onClose: () => void
}

export function FarmerSheet({ farmer, transfers, onClose }: FarmerSheetProps) {
  return (
    <Sheet
      open={farmer !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <SheetContent
        side="right"
        className="gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-lg"
      >
        {farmer && <FarmerTransferDetails farmer={farmer} transfers={transfers} />}
      </SheetContent>
    </Sheet>
  )
}

function FarmerTransferDetails({
  farmer,
  transfers,
}: {
  farmer: ContractFarmer
  transfers: StockTransfer[]
}) {
  const lines = linesSentByFarmer(transfers, farmer.id)
  const groups = transfersSentByFarmer(transfers, farmer.id)
  const bags = lines.reduce((total, line) => total + line.bags, 0)
  const transferCount = groups.length

  return (
    <>
      <SheetHeader className="border-b pr-12">
        <SheetTitle>{farmer.name}</SheetTitle>
        <SheetDescription>
          {farmer.accountNumber} · {farmer.station.name} · {farmer.family.name}
        </SheetDescription>
      </SheetHeader>

      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-4">
        <section className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border p-3">
            <p className="text-sm text-muted-foreground">Transfers sent</p>
            <p className="mt-1 font-secondary text-xl font-semibold tabular-nums">
              {formatNumber(transferCount)}
            </p>
          </div>
          <div className="rounded-xl border p-3">
            <p className="text-sm text-muted-foreground">Bags sent</p>
            <p className="mt-1 font-secondary text-xl font-semibold tabular-nums">
              {formatNumber(bags)}
            </p>
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <h3 className="text-sm font-medium">Stock sent</h3>
          {groups.length === 0 ? (
            <p className="text-sm text-muted-foreground">No transfers from this farmer.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {groups.map(({ transfer, lines: sent }) => {
                const generations = [...new Set(sent.map((line) => line.generation.name))]
                return (
                  <article key={transfer.id} className="flex flex-col gap-3 rounded-xl border p-3">
                    <div className="flex flex-col gap-1 text-sm">
                      <p className="text-xs text-muted-foreground">
                        {formatDate(transfer.transferDate)} · {transfer.truckNumber} ·{' '}
                        {transfer.toLocation}
                        {generations.length === 1 ? ` · ${generations[0]}` : ''}
                      </p>
                      <p>
                        Received by {transfer.toFarmer.name}
                        <span className="block text-xs text-muted-foreground">
                          {transfer.toFarmer.accountNumber} · {transfer.toFarmer.station.name}
                        </span>
                      </p>
                    </div>
                    {generations.length === 1 ? (
                      <SentStockMatrix lines={sent} />
                    ) : (
                      generations.map((generation) => (
                        <div key={generation} className="flex flex-col gap-2">
                          <p className="text-xs font-medium text-muted-foreground">{generation}</p>
                          <SentStockMatrix
                            lines={sent.filter((line) => line.generation.name === generation)}
                          />
                        </div>
                      ))
                    )}
                  </article>
                )
              })}
              <div className="flex items-baseline justify-between gap-3 rounded-xl bg-muted/50 px-3 py-3 text-sm font-semibold">
                <span>Total</span>
                <span className="font-secondary tabular-nums">{formatNumber(bags)} bags</span>
              </div>
            </div>
          )}
        </section>
      </div>
    </>
  )
}
