import { useState } from 'react'
import { Search } from 'lucide-react'
import { SegmentedControl } from '@/components/shared/segmented-control'
import { Badge } from '@/components/ui/badge'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Progress } from '@/components/ui/progress'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { localDayKey } from '@/features/farmers/components/farmer-table/labels'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { formatDate, formatDecimal, formatNumber } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useRememberedState } from '@/stores/view-state-store'
import { sampleRequisitions } from '../api/mock-data'
import type { SeedDispatch } from '../api/types'
import { awaitingLots, isWaitingLot, type AwaitingLot } from '../lib/awaiting'
import { sampleSizeOptions } from '../lib/sample-sizes'

type Scope = 'waiting' | 'fulfilled'

const quantityLabel = (lot: AwaitingLot, value: number) =>
  lot.requisition.unit === 'ACRES' ? `${formatDecimal(value)} acres` : `${formatNumber(value)} bags`

type AwaitingTabProps = {
  season: Season
  viewKey: string
  dispatches: SeedDispatch[]
}

export function AwaitingTab({ season, viewKey, dispatches }: AwaitingTabProps) {
  const [today] = useState(() => localDayKey(new Date().toISOString()))
  const [scope, setScope] = useRememberedState<Scope>(`${viewKey}:scope`, 'waiting')
  const [search, setSearch] = useRememberedState(`${viewKey}:search`, '')

  const lots = awaitingLots(
    sampleRequisitions(Number(season.startDate.slice(0, 4))),
    dispatches,
    sampleSizeOptions(),
    today,
  )
  const waiting = lots.filter(isWaitingLot)
  const fulfilled = lots.filter((lot) => !isWaitingLot(lot))
  const scoped = scope === 'waiting' ? waiting : fulfilled
  const term = search.trim().toLowerCase()
  const rows = scoped.filter((lot) => {
    const haystack = [
      lot.requisition.farmer.name,
      lot.requisition.farmer.station.name,
      lot.requisition.variety.name,
      lot.requisition.seedSize?.name ?? '',
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(term)
  })

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <SegmentedControl
          label="Show requisitions"
          options={[
            { value: 'waiting', label: `Waiting (${waiting.length})` },
            { value: 'fulfilled', label: `Fulfilled (${fulfilled.length})` },
          ]}
          value={scope}
          onChange={setScope}
        />
        <InputGroup className="lg:max-w-xs">
          <InputGroupAddon>
            <Search aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            placeholder="Search farmer, station or variety"
            aria-label="Search awaiting requisitions"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </InputGroup>
      </div>

      <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              <TableHead className="px-4">Farmer</TableHead>
              <TableHead>Variety</TableHead>
              <TableHead>Unit</TableHead>
              <TableHead>Delivery</TableHead>
              <TableHead className="text-right">Approved</TableHead>
              <TableHead className="text-right">Sent</TableHead>
              <TableHead className="text-right">Awaiting</TableHead>
              <TableHead className="w-40">Fulfilment</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={8} className="h-32 text-center text-muted-foreground">
                  {scope === 'waiting'
                    ? 'Nothing is waiting for dispatch.'
                    : 'No fulfilled requisitions match your search.'}
                </TableCell>
              </TableRow>
            )}
            {rows.map((lot) => {
              const sent = lot.delivered + lot.inTransit
              return (
                <TableRow key={lot.requisition.id}>
                  <TableCell className="px-4">
                    <div className="flex flex-col">
                      <span className="font-medium">{lot.requisition.farmer.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {lot.requisition.farmer.accountNumber} · {lot.requisition.farmer.station.name}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span>{lot.requisition.variety.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {lot.requisition.seedSize?.name ?? 'No seed size'}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{lot.requisition.unit === 'ACRES' ? 'Acres' : 'Bags'}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <span>{formatDate(lot.requisition.requestedDeliveryDate)}</span>
                      {lot.isOverdue && (
                        <Badge variant="destructive" className="w-fit">
                          Overdue
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-secondary tabular-nums">
                    {quantityLabel(lot, lot.quantity.approved)}
                  </TableCell>
                  <TableCell className="text-right font-secondary tabular-nums">
                    <div className="flex flex-col items-end">
                      <span>{quantityLabel(lot, sent)}</span>
                      {lot.inTransit > 0 && (
                        <span className="text-xs text-muted-foreground">
                          {quantityLabel(lot, lot.inTransit)} in transit
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell
                    className={cn(
                      'text-right font-secondary font-semibold tabular-nums',
                      lot.quantity.remaining > 0 && 'text-primary',
                    )}
                  >
                    <div className="flex flex-col items-end">
                      <span>
                        {lot.quantity.remaining > 0
                          ? quantityLabel(lot, lot.quantity.remaining)
                          : 'Fulfilled'}
                      </span>
                      {lot.bagsToLoad !== null && lot.bagsToLoad > 0 && (
                        <span className="text-xs font-normal text-muted-foreground">
                          {formatNumber(lot.bagsToLoad)} bags to load
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1.5">
                      <span className="text-sm tabular-nums">{lot.fulfillmentPercent}%</span>
                      <Progress
                        value={lot.fulfillmentPercent}
                        aria-label={`${lot.fulfillmentPercent}% fulfilled`}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
