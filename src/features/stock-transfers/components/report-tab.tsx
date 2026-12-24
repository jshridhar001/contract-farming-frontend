import { ExportReportButton } from '@/components/shared/export-report-button'
import { StatusBadge } from '@/components/shared/status-badge'
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { OptionSelect } from '@/features/seed-contracts/components/summary-filters-bar'
import type { StockTransfer } from '../api/types'
import type { ExcelReportRow } from '@/lib/excel-report'
import { formatDate, formatNumber } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useRememberedState } from '@/stores/view-state-store'
import {
  EMPTY_REPORT_FILTERS,
  filterReportRows,
  groupReportRows,
  reportBags,
  reportFilterOptions,
  reportRowsOf,
  sizeTotal,
  sizesOf,
  type ReportFilters,
  type TransferReportRow,
} from '../lib/report'
import { TRANSFER_STATUS_LABELS } from '../lib/summary'
import {
  TRANSFER_DIMENSION_LABELS,
  TRANSFER_DIMENSIONS,
  type TransferDimension,
} from '../schemas'

const ALL = { value: 'all', label: 'All' }

type ReportTabProps = {
  season: string
  viewKey: string
  transfers: StockTransfer[]
}

export function ReportTab({ season, viewKey, transfers }: ReportTabProps) {
  const [filters, setFilters] = useRememberedState<ReportFilters>(
    `${viewKey}:report-filters`,
    EMPTY_REPORT_FILTERS,
  )
  const [groupBy, setGroupBy] = useRememberedState<TransferDimension | 'none'>(
    `${viewKey}:report-group`,
    'none',
  )

  const allRows = reportRowsOf(transfers)
  const options = reportFilterOptions(allRows)
  const rows = filterReportRows(allRows, filters)
  const sizes = sizesOf(rows)
  const groups = groupReportRows(rows, groupBy, sizes)

  const setFilter = (key: keyof ReportFilters, value: string) =>
    setFilters((current) => ({ ...current, [key]: value }))

  const reportSnapshot = () => {
    const headers = [
      'Date',
      'From farmer',
      'To farmer',
      'Destination',
      'Variety',
      'Generation',
      'Status',
      'Total bags',
      ...sizes.map((size) => size.name),
    ]
    const detailRow = (row: TransferReportRow): ExcelReportRow => ({
      kind: 'detail',
      values: [
        formatDate(row.transfer.transferDate),
        row.transfer.fromFarmer.name,
        row.transfer.toFarmer.name,
        row.transfer.toLocation,
        row.variety.name,
        row.generation,
        TRANSFER_STATUS_LABELS[row.transfer.status],
        row.bags,
        ...sizes.map((size) => row.sizeBags[size.id] ?? null),
      ],
    })
    const totalRow = (groupRows: TransferReportRow[]): ExcelReportRow => ({
      kind: 'totals',
      values: [
        'Total',
        null,
        null,
        null,
        null,
        null,
        null,
        reportBags(groupRows),
        ...sizes.map((size) => sizeTotal(groupRows, size.id) || null),
      ],
    })
    const groupRow = (label: string, count: number, groupRows: TransferReportRow[]): ExcelReportRow => ({
      kind: 'group',
      values: [
        `${label} (${count})`,
        null,
        null,
        null,
        null,
        null,
        null,
        reportBags(groupRows),
        ...sizes.map((size) => sizeTotal(groupRows, size.id) || null),
      ],
    })

    const filterLines = [
      ...(filters.fromFarmer !== 'all'
        ? [`Source farmer: ${options.fromFarmers.find((item) => item.id === filters.fromFarmer)?.name ?? filters.fromFarmer}`]
        : []),
      ...(filters.toFarmer !== 'all'
        ? [`Destination farmer: ${options.toFarmers.find((item) => item.id === filters.toFarmer)?.name ?? filters.toFarmer}`]
        : []),
      ...(filters.variety !== 'all' ? [`Variety: ${filters.variety}`] : []),
      ...(filters.seedSize !== 'all' ? [`Seed size: ${filters.seedSize}`] : []),
      ...(filters.destination !== 'all' ? [`Destination: ${filters.destination}`] : []),
      ...(filters.station !== 'all' ? [`Station: ${filters.station}`] : []),
      ...(groupBy !== 'none' ? [`Grouped by: ${TRANSFER_DIMENSION_LABELS[groupBy]}`] : []),
    ]

    const body: ExcelReportRow[] =
      groupBy === 'none'
        ? [...rows.map(detailRow), totalRow(rows)]
        : [
            ...groups.flatMap((group) => [
              groupRow(group.label, group.rows.length, group.rows),
              ...group.rows.map(detailRow),
              totalRow(group.rows),
            ]),
            totalRow(rows),
          ]

    return {
      title: 'Stock transfer report',
      subtitle: 'This report follows the current filters and grouping.',
      season: `Season ${season}`,
      fileName: `stock-transfers-${season}-report`,
      headers,
      rows: body,
      filterLines,
      metaLines: [
        `${rows.length.toLocaleString('en-IN')} ${rows.length === 1 ? 'row' : 'rows'}`,
        `${reportBags(rows).toLocaleString('en-IN')} bags`,
      ],
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <OptionSelect
          label="Filter by source farmer"
          options={[ALL, ...options.fromFarmers.map((item) => ({ value: item.id, label: item.name }))]}
          value={filters.fromFarmer}
          onChange={(value) => setFilter('fromFarmer', value)}
        />
        <OptionSelect
          label="Filter by destination farmer"
          options={[ALL, ...options.toFarmers.map((item) => ({ value: item.id, label: item.name }))]}
          value={filters.toFarmer}
          onChange={(value) => setFilter('toFarmer', value)}
        />
        <OptionSelect
          label="Filter by variety"
          options={[ALL, ...options.varieties.map((item) => ({ value: item.name, label: item.name }))]}
          value={filters.variety}
          onChange={(value) => setFilter('variety', value)}
        />
        <OptionSelect
          label="Filter by seed size"
          options={[ALL, ...options.sizes.map((item) => ({ value: item.name, label: item.name }))]}
          value={filters.seedSize}
          onChange={(value) => setFilter('seedSize', value)}
        />
        <OptionSelect
          label="Filter by destination"
          options={[ALL, ...options.destinations.map((item) => ({ value: item, label: item }))]}
          value={filters.destination}
          onChange={(value) => setFilter('destination', value)}
        />
        <OptionSelect
          label="Filter by station"
          options={[ALL, ...options.stations.map((item) => ({ value: item.name, label: item.name }))]}
          value={filters.station}
          onChange={(value) => setFilter('station', value)}
        />
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <OptionSelect
          label="Group report by"
          className="w-full lg:w-56"
          options={[
            { value: 'none', label: 'No grouping' },
            ...TRANSFER_DIMENSIONS.map((value) => ({
              value,
              label: `Group by ${TRANSFER_DIMENSION_LABELS[value].toLowerCase()}`,
            })),
          ]}
          value={groupBy}
          onChange={(value) => {
            const next = value === 'none' ? 'none' : TRANSFER_DIMENSIONS.find((item) => item === value)
            if (next) setGroupBy(next)
          }}
        />
        <ExportReportButton
          className="lg:ml-auto"
          disabled={rows.length === 0}
          snapshot={reportSnapshot}
        />
      </div>

      {rows.length === 0 ? (
        <p className="rounded-xl py-12 text-center text-sm text-muted-foreground ring-1 ring-foreground/10">
          {allRows.length > 0
            ? 'No transfers match your filters.'
            : `No seed has been transferred in season ${season} yet.`}
        </p>
      ) : (
        <div className="flex flex-col gap-6">
          {groups.map((group) => (
            <section key={group.id} className="flex min-w-0 flex-col gap-3">
              {group.label && (
                <h2 className="rounded-lg bg-primary/10 px-4 py-2 font-heading text-base font-medium">
                  {group.label}
                  <span className="ml-2 font-secondary text-sm font-normal text-muted-foreground tabular-nums">
                    {formatNumber(group.rows.length)}
                  </span>
                </h2>
              )}
              <ReportTable rows={group.rows} sizes={sizes} />
            </section>
          ))}
          {groupBy !== 'none' && (
            <p className="text-sm text-muted-foreground">
              {formatNumber(rows.length)} rows · {formatNumber(reportBags(rows))} bags
            </p>
          )}
        </div>
      )}
    </div>
  )
}

function ReportTable({
  rows,
  sizes,
}: {
  rows: TransferReportRow[]
  sizes: Array<{ id: string; name: string }>
}) {
  return (
    <div className="overflow-x-auto rounded-xl ring-1 ring-foreground/10">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50 hover:bg-muted/50">
            <TableHead className="px-4">Date</TableHead>
            <TableHead className="px-4">From farmer</TableHead>
            <TableHead className="px-4">To farmer</TableHead>
            <TableHead className="px-4">Destination</TableHead>
            <TableHead className="px-4">Variety</TableHead>
            <TableHead className="px-4">Generation</TableHead>
            <TableHead className="px-4">Status</TableHead>
            <TableHead className="px-4 text-right">Total bags</TableHead>
            {sizes.map((size) => (
              <TableHead key={size.id} className="px-4 text-right font-secondary">
                {size.name}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell className="px-4 font-secondary tabular-nums">
                {formatDate(row.transfer.transferDate)}
              </TableCell>
              <TableCell className="px-4 font-medium">{row.transfer.fromFarmer.name}</TableCell>
              <TableCell className="px-4 font-medium">{row.transfer.toFarmer.name}</TableCell>
              <TableCell className="px-4">{row.transfer.toLocation}</TableCell>
              <TableCell className="px-4">{row.variety.name}</TableCell>
              <TableCell className="px-4">{row.generation}</TableCell>
              <TableCell className="px-4">
                <StatusBadge
                  status={row.transfer.status}
                  label={TRANSFER_STATUS_LABELS[row.transfer.status]}
                />
              </TableCell>
              <TableCell className="px-4 text-right font-secondary tabular-nums">
                {formatNumber(row.bags)}
              </TableCell>
              {sizes.map((size) => (
                <TableCell
                  key={size.id}
                  className={cn(
                    'px-4 text-right font-secondary tabular-nums',
                    !row.sizeBags[size.id] && 'text-muted-foreground',
                  )}
                >
                  {row.sizeBags[size.id] ? formatNumber(row.sizeBags[size.id]) : '—'}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={7} className="px-4 font-semibold">
              Total
            </TableCell>
            <TableCell className="px-4 text-right font-secondary font-semibold tabular-nums">
              {formatNumber(reportBags(rows))}
            </TableCell>
            {sizes.map((size) => (
              <TableCell
                key={size.id}
                className="px-4 text-right font-secondary font-semibold tabular-nums"
              >
                {sizeTotal(rows, size.id) ? formatNumber(sizeTotal(rows, size.id)) : '—'}
              </TableCell>
            ))}
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  )
}
