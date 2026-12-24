import { useState } from 'react'
import { Repeat, Search, Truck, Users } from 'lucide-react'
import { ExportReportButton } from '@/components/shared/export-report-button'
import { SegmentedControl } from '@/components/shared/segmented-control'
import { StatCard } from '@/components/shared/stat-card'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { StockTransfer } from '../api/types'
import { formatNumber } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useRememberedState } from '@/stores/view-state-store'
import { groupTransfers, headlineOf, type TransferBreakdownRow } from '../lib/summary'
import {
  TRANSFER_DIMENSION_FILES,
  TRANSFER_DIMENSION_LABELS,
  TRANSFER_DIMENSIONS,
  type TransferDimension,
} from '../schemas'
import { FarmerSheet } from './farmer-sheet'

type OverviewTabProps = {
  season: string
  viewKey: string
  transfers: StockTransfer[]
  groupBy: TransferDimension
  onGroupByChange: (groupBy: TransferDimension) => void
}

function BreakdownTable({
  nameHeader,
  rows,
  totals,
  onRowClick,
}: {
  nameHeader: string
  rows: TransferBreakdownRow[]
  totals: { transfers: number; bags: number }
  onRowClick?: (row: TransferBreakdownRow) => void
}) {
  return (
    <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50 hover:bg-muted/50">
            <TableHead className="px-4">{nameHeader}</TableHead>
            <TableHead className="text-right">Transfers</TableHead>
            <TableHead className="px-4 text-right">Bags</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={3} className="h-24 text-center text-muted-foreground">
                No transfers match this grouping.
              </TableCell>
            </TableRow>
          )}
          {rows.map((row) => (
            <TableRow
              key={row.id}
              className={cn(onRowClick && 'cursor-pointer')}
              onClick={() => onRowClick?.(row)}
            >
              <TableCell className="px-4">
                <div className="flex flex-col">
                  <span className="font-medium">{row.name}</span>
                  {row.hint && <span className="text-xs text-muted-foreground">{row.hint}</span>}
                </div>
              </TableCell>
              <TableCell className="text-right font-secondary tabular-nums">
                {formatNumber(row.transfers)}
              </TableCell>
              <TableCell className="px-4 text-right font-secondary tabular-nums">
                {formatNumber(row.bags)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
        {rows.length > 0 && (
          <TableFooter>
            <TableRow>
              <TableCell className="px-4 font-semibold">Total</TableCell>
              <TableCell className="text-right font-secondary font-semibold tabular-nums">
                {formatNumber(totals.transfers)}
              </TableCell>
              <TableCell className="px-4 text-right font-secondary font-semibold tabular-nums">
                {formatNumber(totals.bags)}
              </TableCell>
            </TableRow>
          </TableFooter>
        )}
      </Table>
    </div>
  )
}

export function OverviewTab({
  season,
  viewKey,
  transfers,
  groupBy,
  onGroupByChange,
}: OverviewTabProps) {
  const headline = headlineOf(transfers)
  const [search, setSearch] = useRememberedState(`${viewKey}:overview-search`, '')
  const [openFarmerId, setOpenFarmerId] = useState<string | null>(null)
  const openFarmer =
    transfers.find((transfer) => transfer.fromFarmer.id === openFarmerId)?.fromFarmer ?? null
  const term = search.trim().toLowerCase()
  const rows = groupTransfers(transfers, groupBy).filter((row) =>
    `${row.name} ${row.hint ?? ''}`.toLowerCase().includes(term),
  )
  const totals = {
    transfers: rows.reduce((sum, row) => sum + row.transfers, 0),
    bags: rows.reduce((sum, row) => sum + row.bags, 0),
  }
  const searchLabel = `Search by ${TRANSFER_DIMENSION_LABELS[groupBy].toLowerCase()}`

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Transfers"
          value={formatNumber(headline.transfers)}
          hint={
            headline.nulled > 0
              ? `${formatNumber(headline.pending)} pending · ${formatNumber(headline.nulled)} left out`
              : `${formatNumber(headline.active)} active · ${formatNumber(headline.pending)} pending`
          }
          icon={Repeat}
        />
        <StatCard
          label="Bags moved"
          value={formatNumber(headline.bags)}
          hint="Null and cancelled transfers are left out"
          icon={Truck}
        />
        <StatCard
          label="Farmers sending"
          value={formatNumber(headline.farmersSending)}
          hint="Bags sent to another farmer"
          icon={Users}
        />
        <StatCard
          label="Farmers receiving"
          value={formatNumber(headline.farmersReceiving)}
          hint="Bags added to their stock"
          icon={Users}
        />
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="max-w-full overflow-x-auto whitespace-nowrap">
          <SegmentedControl
            label="Show by"
            options={TRANSFER_DIMENSIONS.map((value) => ({
              value,
              label: TRANSFER_DIMENSION_LABELS[value],
            }))}
            value={groupBy}
            onChange={(next) => {
              if (next !== groupBy) setSearch('')
              onGroupByChange(next)
            }}
          />
        </div>
        <InputGroup className="lg:max-w-xs">
          <InputGroupAddon>
            <Search aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            placeholder={searchLabel}
            aria-label={searchLabel}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </InputGroup>
        <ExportReportButton
          className="lg:ml-auto"
          disabled={rows.length === 0}
          snapshot={() => ({
            title: `Stock transfers by ${TRANSFER_DIMENSION_LABELS[groupBy].toLowerCase()}`,
            subtitle: 'This report follows the current grouping and search.',
            season: `Season ${season}`,
            fileName: `stock-transfers-${season}-by-${TRANSFER_DIMENSION_FILES[groupBy]}`,
            headers: [TRANSFER_DIMENSION_LABELS[groupBy], 'Transfers', 'Bags'],
            rows: [
              ...rows.map((row) => ({
                kind: 'detail' as const,
                values: [
                  row.hint ? `${row.name} (${row.hint})` : row.name,
                  row.transfers,
                  row.bags,
                ],
              })),
              { kind: 'totals' as const, values: ['Total', totals.transfers, totals.bags] },
            ],
            filterLines: [
              `Grouped by: ${TRANSFER_DIMENSION_LABELS[groupBy]}`,
              ...(search.trim() ? [`Search: ${search.trim()}`] : []),
            ],
            metaLines: [`${rows.length} ${rows.length === 1 ? 'group' : 'groups'}`],
          })}
        />
      </div>

      <BreakdownTable
        nameHeader={TRANSFER_DIMENSION_LABELS[groupBy]}
        rows={rows}
        totals={totals}
        onRowClick={groupBy === 'fromFarmer' ? (row) => setOpenFarmerId(row.id) : undefined}
      />

      <FarmerSheet
        farmer={openFarmer}
        transfers={transfers}
        onClose={() => setOpenFarmerId(null)}
      />
    </div>
  )
}
