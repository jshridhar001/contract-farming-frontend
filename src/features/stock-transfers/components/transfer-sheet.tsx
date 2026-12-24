import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { TriangleAlert } from 'lucide-react'
import { StatusBadge } from '@/components/shared/status-badge'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { transferBags, type StockTransfer } from '../api/types'
import { formatDate, formatNumber } from '@/lib/format'
import { cancelTransferMutationOptions } from '../api/mutations'
import { TRANSFER_STATUS_LABELS } from '../lib/summary'

type TransferSheetProps = {
  transfer: StockTransfer | null
  onClose: () => void
}

const weight = (value: number | null) => (value === null ? null : `${formatNumber(value)} kg`)

export function TransferSheet({ transfer, onClose }: TransferSheetProps) {
  return (
    <Sheet
      open={transfer !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <SheetContent
        side="right"
        className="gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-lg"
      >
        {transfer && <TransferDetails transfer={transfer} />}
      </SheetContent>
    </Sheet>
  )
}

function TransferDetails({ transfer }: { transfer: StockTransfer }) {
  const queryClient = useQueryClient()
  const cancel = useMutation(cancelTransferMutationOptions(queryClient))
  const [confirming, setConfirming] = useState(false)
  const canCancel = transfer.status !== 'CANCELLED' && transfer.status !== 'NULL'
  const transport = [
    { label: 'Gate pass', value: transfer.gatePassNumber },
    { label: 'Weight slip', value: transfer.weightSlipNumber },
    { label: 'Driver mobile', value: transfer.driverMobileNumber },
    { label: 'Gross weight', value: weight(transfer.grossWeightKg) },
    { label: 'Tare weight', value: weight(transfer.tareWeightKg) },
    { label: 'Net weight', value: weight(transfer.netWeightKg) },
  ]

  return (
    <>
      <SheetHeader className="border-b pr-12">
        <div className="flex flex-wrap items-center gap-2">
          <SheetTitle>{transfer.truckNumber}</SheetTitle>
          <StatusBadge status={transfer.status} label={TRANSFER_STATUS_LABELS[transfer.status]} />
        </div>
        <SheetDescription>
          {formatDate(transfer.transferDate)} · {transfer.fromFarmer.name} to {transfer.toFarmer.name}
        </SheetDescription>
      </SheetHeader>

      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-4">
        <section className="flex flex-col gap-3">
          <h3 className="text-sm font-medium">Farmers</h3>
          <dl className="grid grid-cols-2 gap-4">
            <div className="flex min-w-0 flex-col gap-0.5 text-sm">
              <dt className="text-muted-foreground">From</dt>
              <dd className="font-medium">{transfer.fromFarmer.name}</dd>
              <dd className="text-xs text-muted-foreground">
                {transfer.fromFarmer.accountNumber} · {transfer.fromFarmer.station.name}
              </dd>
            </div>
            <div className="flex min-w-0 flex-col gap-0.5 text-sm">
              <dt className="text-muted-foreground">To</dt>
              <dd className="font-medium">{transfer.toFarmer.name}</dd>
              <dd className="text-xs text-muted-foreground">
                {transfer.toFarmer.accountNumber} · {transfer.toLocation}
              </dd>
            </div>
          </dl>
        </section>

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
          <h3 className="text-sm font-medium">Bags moved</h3>
          <div className="flex flex-col divide-y overflow-hidden rounded-xl border">
            {transfer.lines.map((line) => (
              <div key={line.id} className="flex items-baseline justify-between gap-3 p-3 text-sm">
                <div className="flex min-w-0 flex-col">
                  <span>
                    {line.variety.name} {line.seedSize.name} · {line.generation.name}
                  </span>
                </div>
                <span className="shrink-0 font-secondary tabular-nums">
                  {formatNumber(line.bags)} bags
                </span>
              </div>
            ))}
            <div className="flex items-baseline justify-between gap-3 bg-muted/50 p-3 font-semibold">
              <span>Total</span>
              <span className="font-secondary tabular-nums">
                {formatNumber(transferBags(transfer))} bags
              </span>
            </div>
          </div>
        </section>

        {transfer.remarks && (
          <section className="flex flex-col gap-2">
            <h3 className="text-sm font-medium">Remarks</h3>
            <p className="text-sm wrap-break-word text-muted-foreground">{transfer.remarks}</p>
          </section>
        )}
      </div>

      {canCancel && (
        <SheetFooter className="mt-0 border-t">
          <Button
            variant="destructive"
            className="w-full"
            disabled={cancel.isPending}
            onClick={() => setConfirming(true)}
          >
            Cancel transfer
          </Button>
        </SheetFooter>
      )}

      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-warning/10 text-warning dark:bg-warning/20">
              <TriangleAlert />
            </AlertDialogMedia>
            <AlertDialogTitle>Cancel this transfer?</AlertDialogTitle>
            <AlertDialogDescription>
              Its bags will leave the totals. In this demo the change stays in this session only.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep transfer</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                void cancel.mutateAsync(transfer.id).then(() => setConfirming(false))
              }}
            >
              Cancel transfer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
