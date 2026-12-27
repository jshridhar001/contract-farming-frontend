import { useState } from 'react'
import {
  Clock,
  LandPlot,
  Package,
  PackageCheck,
  Search,
  Truck,
} from 'lucide-react'
import { ExportReportButton } from '@/components/shared/export-report-button'
import { SegmentedControl } from '@/components/shared/segmented-control'
import { StatCard } from '@/components/shared/stat-card'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { localDayKey } from '@/features/farmers/components/farmer-table/labels'
import type { Season } from '@/features/seasons/api/seasons.queries'
import {
  OptionSelect,
  SummaryFiltersBar,
} from '@/features/seed-contracts/components/summary-filters-bar'
import { EMPTY_FILTERS, summaryFilterLines } from '@/features/seed-contracts/lib/filters'
import { SummaryTable } from '@/features/seed-requisitions/components/summary-table'
import {
  hasDates,
  sortGroups,
  UNITS,
  type SummarySort,
  type UnitKey,
} from '@/features/seed-requisitions/lib/summary'
import type { ExcelCellValue } from '@/lib/excel-report'
import { formatDecimal, formatNumber } from '@/lib/format'
import { useRememberedState } from '@/stores/view-state-store'
import type { SeedDispatch } from '../api/types'
import type { SeedRequisition } from '@/features/seed-requisitions/api/types'
import {
  DISPATCH_MEASURES,
  groupProgress,
  headlineOf,
  REMAINING_FILTERS,
  requisitionProgress,
  totalsOf,
  type DispatchMeasure,
  type DispatchTotals,
  type ProgressGroup,
  type RemainingFilter,
} from '../lib/overview'
import type { SizeOption } from '../lib/dispatchable'
import { DISPATCH_DIMENSIONS, type DispatchDimension } from '../schemas'
import { ProgressCard } from './progress-card'

const DIMENSION_LABELS: Record<DispatchDimension, string> = {
  farmer: 'Farmer',
  family: 'Family',
  variety: 'Variety',
  station: 'Station',
}

const UNIT_ICONS: Record<UnitKey, typeof LandPlot> = { acres: LandPlot, bags: Package }

const DEFAULT_SORT: SummarySort<DispatchMeasure> = { key: 'label', direction: 'asc' }

function DualValue({ acres, bags }: { acres: number; bags: number }) {
  return (
    <span className="flex flex-col gap-0.5">
      <span>{formatDecimal(acres)} acres</span>
      <span className="text-lg font-medium text-muted-foreground">{formatNumber(bags)} bags</span>
    </span>
  )
}

function SentValue({
  acres,
  bags,
  bagsAsAcres,
  acresTogether,
}: {
  acres: number
  bags: number
  bagsAsAcres: number
  acresTogether: number
}) {
  return (
    <span className="flex flex-col gap-0.5">
      <span>{formatDecimal(acresTogether)} acres</span>
      <span className="text-xs font-normal text-muted-foreground">
        {formatDecimal(acres)} acres originally · {formatDecimal(bagsAsAcres)} acres after converting{' '}
        {formatNumber(bags)} bags
      </span>
    </span>
  )
}

function bagsToLoadOf(rows: ProgressGroup['rows']) {
  const bags = rows.reduce((total, row) => total + (row.bagsToLoad ?? 0), 0)
  return bags > 0 ? `${formatNumber(bags)} bags to load` : null
}

const overviewNumbers = (row: DispatchTotals): ExcelCellValue[] =>
  UNITS.flatMap((unit) => DISPATCH_MEASURES.map(({ key }) => row[unit.key]?.[key] ?? null))

type OverviewTabProps = {
  season: Season
  viewKey: string
  dispatches: SeedDispatch[]
  requisitions: SeedRequisition[]
  sizes: SizeOption[]
  groupBy: DispatchDimension
  onGroupByChange: (groupBy: DispatchDimension) => void
}

export function OverviewTab({
  season,
  viewKey,
  dispatches,
  requisitions,
  sizes,
  groupBy,
  onGroupByChange,
}: OverviewTabProps) {
  const [today] = useState(() => localDayKey(new Date().toISOString()))
  const [filters, setFilters] = useRememberedState(`${viewKey}:filters`, EMPTY_FILTERS)
  const [search, setSearch] = useRememberedState(`${viewKey}:search`, '')
  const [remaining, setRemaining] = useRememberedState<RemainingFilter>(
    `${viewKey}:remaining`,
    'all',
  )
  const [sort, setSort] = useRememberedState(`${viewKey}:sort`, DEFAULT_SORT)

  const approved = requisitions.filter(({ status }) => status === 'APPROVED')
  const progress = requisitionProgress(approved, dispatches, sizes, filters)
  const totals = totalsOf(progress)
  const headline = headlineOf(progress, today)

  const hasRemaining = (row: DispatchTotals) => {
    if (remaining === 'all') return true
    const units = remaining === 'any' ? UNITS.map(({ key }) => key) : [remaining]
    return units.some((unit) => (row[unit]?.remaining ?? 0) > 0)
  }
  const term = search.trim().toLowerCase()
  const groups = sortGroups<DispatchMeasure, ProgressGroup>(
    groupProgress(progress, groupBy).filter(
      (group) => group.label.toLowerCase().includes(term) && hasRemaining(group.totals),
    ),
    sort,
  )
  const shownTotals = totalsOf(groups.flatMap((group) => group.rows))
  const searchLabel = `Search by ${groupBy} name`

  return (
    <div className="flex flex-col gap-4">
      <SummaryFiltersBar
        contracts={approved}
        filters={filters}
        onChange={setFilters}
        dateLabel="Dispatched"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Approved"
          value={<DualValue acres={headline.approvedAcres} bags={headline.approvedBags} />}
          hint={`${formatNumber(headline.farmers)} farmers with approved requisitions`}
          icon={PackageCheck}
        />
        <StatCard
          label="Sent"
          value={
            <SentValue
              acres={headline.sentAcres}
              bags={headline.sentBags}
              bagsAsAcres={headline.sentBagsAsAcres}
              acresTogether={headline.sentAcresTogether}
            />
          }
          hint={`${formatDecimal(totals.acres?.delivered ?? 0)} acres and ${formatNumber(totals.bags?.delivered ?? 0)} bags delivered · ${formatDecimal(totals.acres?.inTransit ?? 0)} acres and ${formatNumber(totals.bags?.inTransit ?? 0)} bags still in transit`}
          icon={Truck}
        />
        <StatCard
          label="Awaiting dispatch"
          value={<DualValue acres={headline.awaitingAcres} bags={headline.awaitingBags} />}
          hint={`${formatNumber(headline.overdue)} past their delivery date`}
          icon={Clock}
        />
        <StatCard
          label="Trucks"
          value={`${formatNumber(headline.bags)} bags`}
          hint={`${formatNumber(headline.trucks)} trucks · ${formatNumber(headline.trucksInTransit)} still in transit`}
          icon={Package}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {UNITS.map(({ key, label, format }) => (
          <ProgressCard
            key={key}
            label={label}
            icon={UNIT_ICONS[key]}
            quantity={totals[key]}
            format={format}
            isDated={hasDates(filters)}
          />
        ))}
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <SegmentedControl
          label="Show by"
          options={DISPATCH_DIMENSIONS.map((value) => ({ value, label: DIMENSION_LABELS[value] }))}
          value={groupBy}
          onChange={(next) => {
            if (next !== groupBy) setSearch('')
            onGroupByChange(next)
          }}
        />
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
        <OptionSelect
          label="Filter by what is still awaiting"
          className="w-full lg:w-48"
          options={REMAINING_FILTERS}
          value={remaining}
          onChange={(value) => {
            const next = REMAINING_FILTERS.find((option) => option.value === value)
            if (next) setRemaining(next.value)
          }}
        />
        <ExportReportButton
          className="lg:ml-auto"
          disabled={groups.length === 0}
          snapshot={() => {
            const remainingLabel = REMAINING_FILTERS.find((option) => option.value === remaining)?.label
            return {
              title: `Dispatch overview by ${DIMENSION_LABELS[groupBy].toLowerCase()}`,
              subtitle: 'This report follows the current filters, search, sorting and grouping.',
              season: `Season ${season.name}`,
              fileName: `seed-dispatch-${season.name}-by-${groupBy}`,
              headers: [
                DIMENSION_LABELS[groupBy],
                ...UNITS.flatMap((unit) =>
                  DISPATCH_MEASURES.map(({ label }) => `${unit.label} ${label.toLowerCase()}`),
                ),
              ],
              rows: [
                ...groups.map((group) => ({
                  kind: 'detail' as const,
                  values: [
                    group.hint ? `${group.label} (${group.hint})` : group.label,
                    ...overviewNumbers(group.totals),
                  ],
                })),
                { kind: 'totals' as const, values: ['Total', ...overviewNumbers(shownTotals)] },
              ],
              filterLines: [
                `Grouped by: ${DIMENSION_LABELS[groupBy]}`,
                ...summaryFilterLines(filters, approved, 'Dispatched'),
                ...(search.trim() ? [`Search: ${search.trim()}`] : []),
                ...(remaining !== 'all' && remainingLabel ? [`Awaiting: ${remainingLabel}`] : []),
                `Sorted by: ${sort.key} (${sort.direction === 'desc' ? 'descending' : 'ascending'})`,
              ],
              metaLines: [`${groups.length} ${groups.length === 1 ? 'group' : 'groups'}`],
            }
          }}
        />
      </div>

      <SummaryTable
        measures={DISPATCH_MEASURES}
        groupLabel={DIMENSION_LABELS[groupBy]}
        missingLabel="No approved requisition"
        groups={groups}
        totals={shownTotals}
        sort={sort}
        onSortChange={setSort}
        emptyMessage={
          approved.length > 0
            ? 'Nothing matches your search or filters.'
            : `No approved requisitions for season ${season.name} yet.`
        }
        note={(group, unit, measure) => {
          if (unit !== 'acres' || measure !== 'remaining') return null
          if (!group) return bagsToLoadOf(groups.flatMap((item) => item.rows))
          const match = groups.find((item) => item.id === group.id)
          return match ? bagsToLoadOf(match.rows) : null
        }}
      />
    </div>
  )
}
