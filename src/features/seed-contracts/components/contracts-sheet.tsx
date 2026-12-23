import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { formatDate, formatDecimal, formatNumber } from '@/lib/format'
import type { SeedContract } from '../api/types'

export type ContractsSelection = { title: string; contracts: SeedContract[] }

const quantityLabel = ({ unit, contracted }: SeedContract) =>
  unit === 'ACRES' ? `${formatDecimal(contracted)} acres` : `${formatNumber(contracted)} bags`

/** The contracts behind one number in the summary. */
export function ContractsSheet({
  selection,
  onClose,
}: {
  selection: ContractsSelection | null
  onClose: () => void
}) {
  const count = selection?.contracts.length ?? 0
  return (
    <Sheet
      open={selection !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <SheetContent
        side="right"
        className="gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md"
      >
        <SheetHeader className="border-b pr-12">
          <SheetTitle>{selection?.title}</SheetTitle>
          <SheetDescription>
            {formatNumber(count)} seed {count === 1 ? 'contract' : 'contracts'}
          </SheetDescription>
        </SheetHeader>
        <ul className="min-h-0 flex-1 divide-y overflow-y-auto px-4">
          {selection?.contracts.map((contract) => (
            <li key={contract.id} className="flex items-start justify-between gap-4 py-3">
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate text-sm font-medium">{contract.farmer.name}</span>
                <span className="text-sm text-muted-foreground">
                  {contract.variety.name} · {contract.seedSize?.name ?? 'No seed size'}
                </span>
                <span className="text-xs text-muted-foreground">
                  {contract.farmer.station.name} · {formatDate(contract.contractDate)}
                </span>
              </div>
              <div className="flex shrink-0 flex-col items-end font-secondary text-sm tabular-nums">
                <span className="font-medium">{quantityLabel(contract)}</span>
              </div>
            </li>
          ))}
        </ul>
      </SheetContent>
    </Sheet>
  )
}
