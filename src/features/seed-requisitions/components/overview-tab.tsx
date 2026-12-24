import { LandPlot, Package, Search } from 'lucide-react'
import { ExportReportButton } from '@/components/shared/export-report-button'
import { SegmentedControl } from '@/components/shared/segmented-control'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import type { SeedContract } from '@/features/seed-contracts/api/types'
import {
  OptionSelect,
  SummaryFiltersBar,
} from '@/features/seed-contracts/components/summary-filters-bar'
import { summaryFilterLines, type SummaryFilters } from '@/features/seed-contracts/lib/filters'
import type { ExcelCellValue } from '@/lib/excel-report'
import { useRememberedState } from '@/stores/view-state-store'
import type { SeedRequisition } from '../api/types'
import {
  filterContracts,
  groupContracts,
  hasDates,
  hasRemaining,
  MEASURES,
  REMAINING_FILTERS,
  sortGroups,
  summarise,
  UNITS,
  type Measure,
  type RemainingFilter,
  type SummaryGroup,
  type SummarySort,
  type SummaryTotals,
  type UnitKey,
} from '../lib/summary'
import { OVERVIEW_DIMENSIONS, type OverviewDimension } from '../schemas'
import { QuantityCard } from './quantity-card'
import { SummaryTable } from './summary-table'

const DIMENSION_LABELS: Record<OverviewDimension, string> = {
  farmer: 'Farmer',
  variety: 'Variety',
  station: 'Station',
}

const UNIT_ICONS: Record<UnitKey, typeof LandPlot> = { acres: LandPlot, bags: Package }

const DEFAULT_SORT: SummarySort = { key: 'label', direction: 'asc' }

const overviewNumbers = (row: SummaryTotals): ExcelCellValue[] =>
  UNITS.flatMap((unit) => MEASURES.map(({ key }) => row[unit.key]?.[key] ?? null))

type OverviewTabProps = {
  season: string
  /** Prefix for the remembered search, remaining filter and sorting. */
  viewKey: string
  /** Every contract of the season, including those nobody has requested against. */
  contracts: SeedContract[]
  requisitions: SeedRequisition[]
  filters: SummaryFilters
  onFiltersChange: (filters: SummaryFilters) => void
  groupBy: OverviewDimension
  onGroupByChange: (groupBy: OverviewDimension) => void
}

export function OverviewTab({
  season,
  viewKey,
  contracts,
  requisitions,
  filters,
  onFiltersChange,
  groupBy,
  onGroupByChange,
}: OverviewTabProps) {
  const [search, setSearch] = useRememberedState(`${viewKey}:search`, '')
  const [remaining, setRemaining] = useRememberedState<RemainingFilter>(
    `${viewKey}:remaining`,
    'all',
  )
  const [sort, setSort] = useRememberedState(`${viewKey}:sort`, DEFAULT_SORT)

  const filtered = filterContracts(contracts, requisitions, filters)
  const filteredTotals = summarise(filtered)
  const term = search.trim().toLowerCase()
  const groups = sortGroups<Measure, SummaryGroup>(
    groupContracts(filtered, groupBy).filter(
      (group) => group.label.toLowerCase().includes(term) && hasRemaining(group.totals, remaining),
    ),
    sort,
  )
  const shownTotals = summarise(groups.flatMap((group) => group.contracts))
  const searchLabel = `Search by ${groupBy} name`

  return (
    <div className="flex flex-col gap-4">
      <SummaryFiltersBar
        contracts={contracts}
        filters={filters}
        onChange={onFiltersChange}
        dateLabel="Requested"
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {UNITS.map(({ key, label, format }) => (
          <QuantityCard
            key={key}
            label={label}
            icon={UNIT_ICONS[key]}
            quantity={filteredTotals[key]}
            format={format}
            isDated={hasDates(filters)}
          />
        ))}
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <SegmentedControl
          label="Show by"
          options={OVERVIEW_DIMENSIONS.map((value) => ({ value, label: DIMENSION_LABELS[value] }))}
          value={groupBy}
          onChange={(next) => {
            // A farmer's name would match no variety or station.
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
          label="Filter by remaining"
          className="w-full lg:w-56"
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
              title: `Seed requisitions by ${DIMENSION_LABELS[groupBy].toLowerCase()}`,
              subtitle: 'This report follows the current filters, search, sorting and grouping.',
              season: `Season ${season}`,
              fileName: `seed-requisitions-${season}-by-${groupBy}`,
              headers: [
                DIMENSION_LABELS[groupBy],
                ...UNITS.flatMap((unit) =>
                  MEASURES.map(({ label }) => `${unit.label} ${label.toLowerCase()}`),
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
                ...summaryFilterLines(filters, contracts, 'Requested'),
                ...(search.trim() ? [`Search: ${search.trim()}`] : []),
                ...(remaining !== 'all' && remainingLabel ? [`Remaining: ${remainingLabel}`] : []),
                `Sorted by: ${sort.key} (${sort.direction === 'desc' ? 'descending' : 'ascending'})`,
              ],
              metaLines: [`${groups.length} ${groups.length === 1 ? 'group' : 'groups'}`],
            }
          }}
        />
      </div>

      <SummaryTable
        measures={MEASURES}
        groupLabel={DIMENSION_LABELS[groupBy]}
        missingLabel="No contract"
        groups={groups}
        totals={shownTotals}
        sort={sort}
        onSortChange={setSort}
        emptyMessage={
          contracts.length > 0
            ? 'Nothing matches your search or filters.'
            : `No seed contracts for season ${season} yet.`
        }
      />
    </div>
  )
}
