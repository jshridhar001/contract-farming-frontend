import { useState } from 'react'
import { Bug, ChevronDown, LandPlot, Leaf, Search, Sprout } from 'lucide-react'
import { DataTableColumnHeader } from '@/components/shared/data-table/data-table-column-header'
import { ExportReportButton } from '@/components/shared/export-report-button'
import { SegmentedControl } from '@/components/shared/segmented-control'
import { StatCard } from '@/components/shared/stat-card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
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
import type { FieldPlantation } from '@/features/plantations/api/types'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { SummaryFiltersBar } from '@/features/seed-contracts/components/summary-filters-bar'
import {
  EMPTY_FILTERS,
  hasFilters,
  summaryFilterLines,
} from '@/features/seed-contracts/lib/filters'
import { formatDate, formatDecimal, formatNumber } from '@/lib/format'
import { useRememberedState } from '@/stores/view-state-store'
import type { FieldRouging } from '../api/types'
import {
  filterableRougingRecords,
  groupCoverages,
  headlineOf,
  matchesCoverageSearch,
  plantationCoverages,
  sortFamilies,
  sortWaitingPlantations,
  totalsOfFamilies,
  waitingPlantations,
  type FamilyCoverage,
  type GapSort,
  type GroupSort,
  type GroupSortKey,
  type PlantationCoverage,
} from '../lib/overview'
import { ROUGING_DIMENSIONS, type RougingDimension } from '../search'

const DIMENSION_LABELS: Record<RougingDimension, string> = {
  family: 'Family',
  variety: 'Variety',
  station: 'Station',
}

const DEFAULT_GROUP_SORT: GroupSort = { key: 'label', direction: 'asc' }
const DEFAULT_GAP_SORT: GapSort = { key: 'acres', direction: 'desc' }

const GROUP_COLUMNS: Array<{ key: GroupSortKey; label: string; align: 'start' | 'end' }> = [
  { key: 'plantations', label: 'Plantations', align: 'end' },
  { key: 'rougedPlantations', label: 'Rouged', align: 'end' },
  { key: 'rougedAcres', label: 'Acres rouged', align: 'end' },
  { key: 'rounds', label: 'Rounds', align: 'end' },
  { key: 'virusInfectedPlantsRemoved', label: 'Virus infected', align: 'end' },
  { key: 'offVarietyPlantsRemoved', label: 'Off-variety', align: 'end' },
  { key: 'latestStart', label: 'Latest round', align: 'end' },
]

function nextSort<K extends string>(
  current: { key: K; direction: 'asc' | 'desc' },
  key: K,
  first: 'asc' | 'desc',
) {
  if (current.key !== key) return { key, direction: first }
  return { key, direction: current.direction === 'asc' ? 'desc' : 'asc' } as const
}

function ariaSort(active: boolean, direction: 'asc' | 'desc') {
  if (!active) return undefined
  return direction === 'asc' ? 'ascending' : 'descending'
}

function SortHead<K extends string>({
  columnKey,
  label,
  align,
  sort,
  first,
  className,
  onSortChange,
}: {
  columnKey: K
  label: string
  align: 'start' | 'end'
  sort: { key: K; direction: 'asc' | 'desc' }
  first: 'asc' | 'desc'
  className?: string
  onSortChange: (sort: { key: K; direction: 'asc' | 'desc' }) => void
}) {
  return (
    <TableHead aria-sort={ariaSort(sort.key === columnKey, sort.direction)} className={className}>
      <DataTableColumnHeader
        canSort
        align={align}
        sorted={sort.key === columnKey && sort.direction}
        onToggleSort={() => onSortChange(nextSort(sort, columnKey, first))}
      >
        {label}
      </DataTableColumnHeader>
    </TableHead>
  )
}

function dateLabel(value: string | null) {
  return value === null ? '—' : formatDate(value)
}

function ExpandButton({
  expanded,
  label,
  onToggle,
}: {
  expanded: boolean
  label: string
  onToggle: () => void
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      aria-expanded={expanded}
      aria-label={expanded ? `Collapse ${label}` : `Expand ${label}`}
      onClick={onToggle}
    >
      <ChevronDown className={expanded ? 'transition-transform' : '-rotate-90 transition-transform'} />
    </Button>
  )
}

function CoverageCells({
  plantations,
  rougedPlantations,
  rougedAcres,
  rounds,
  virusInfectedPlantsRemoved,
  offVarietyPlantsRemoved,
  latestStart,
}: {
  plantations: number
  rougedPlantations: number
  rougedAcres: number
  rounds: number
  virusInfectedPlantsRemoved: number
  offVarietyPlantsRemoved: number
  latestStart: string | null
}) {
  return (
    <>
      <TableCell className="text-right font-secondary tabular-nums">
        {formatNumber(plantations)}
      </TableCell>
      <TableCell className="text-right font-secondary tabular-nums">
        {formatNumber(rougedPlantations)}
      </TableCell>
      <TableCell className="text-right font-secondary tabular-nums">
        {formatDecimal(rougedAcres)}
      </TableCell>
      <TableCell className="text-right font-secondary tabular-nums">{formatNumber(rounds)}</TableCell>
      <TableCell className="text-right font-secondary tabular-nums">
        {formatDecimal(virusInfectedPlantsRemoved)}
      </TableCell>
      <TableCell className="text-right font-secondary tabular-nums">
        {formatDecimal(offVarietyPlantsRemoved)}
      </TableCell>
      <TableCell className="text-right font-secondary tabular-nums">{dateLabel(latestStart)}</TableCell>
    </>
  )
}

function GroupRows({
  group,
  expanded,
  onToggle,
}: {
  group: FamilyCoverage
  expanded: boolean
  onToggle: () => void
}) {
  return (
    <>
      <TableRow className="bg-secondary hover:bg-secondary">
        <TableCell className="px-4">
          <div className="flex items-center gap-2">
            <ExpandButton expanded={expanded} label={group.label} onToggle={onToggle} />
            <span className="font-medium">{group.label}</span>
            <Badge variant="outline" className="tabular-nums">
              {formatNumber(group.farmers.length)}
            </Badge>
          </div>
        </TableCell>
        <CoverageCells
          plantations={group.plantations}
          rougedPlantations={group.rougedPlantations}
          rougedAcres={group.rougedAcres}
          rounds={group.rounds}
          virusInfectedPlantsRemoved={group.virusInfectedPlantsRemoved}
          offVarietyPlantsRemoved={group.offVarietyPlantsRemoved}
          latestStart={group.latestStart}
        />
      </TableRow>
      {expanded &&
        group.plantationRows.map((row) => (
          <TableRow key={`${group.id}:${row.id}`}>
            <TableCell className="px-4">
              <div className="flex flex-col pl-8">
                <span className="font-medium">{row.fieldName}</span>
                <span className="text-xs text-muted-foreground">
                  {row.farmer.name} · {row.variety.name} · {row.seedSize.name}
                </span>
              </div>
            </TableCell>
            <TableCell className="text-right font-secondary tabular-nums">1</TableCell>
            <TableCell className="text-right font-secondary tabular-nums">
              {row.rouged ? '1' : '0'}
            </TableCell>
            <TableCell className="text-right font-secondary tabular-nums">
              {row.rouged ? formatDecimal(row.acres) : formatDecimal(0)}
            </TableCell>
            <TableCell className="text-right font-secondary tabular-nums">
              {formatNumber(row.rounds)}
            </TableCell>
            <TableCell className="text-right font-secondary tabular-nums">
              {formatDecimal(row.virusInfectedPlantsRemoved)}
            </TableCell>
            <TableCell className="text-right font-secondary tabular-nums">
              {formatDecimal(row.offVarietyPlantsRemoved)}
            </TableCell>
            <TableCell className="text-right font-secondary tabular-nums">
              {dateLabel(row.latestStart)}
            </TableCell>
          </TableRow>
        ))}
    </>
  )
}

type RougingOverviewTabProps = {
  season: Season
  viewKey: string
  plantations: FieldPlantation[]
  rougings: FieldRouging[]
  groupBy: RougingDimension
  onGroupByChange: (groupBy: RougingDimension) => void
}

export function RougingOverviewTab({
  season,
  viewKey,
  plantations,
  rougings,
  groupBy,
  onGroupByChange,
}: RougingOverviewTabProps) {
  const [filters, setFilters] = useRememberedState(`${viewKey}:filters`, EMPTY_FILTERS)
  const filterRecords = filterableRougingRecords(plantations)
  const rows = plantationCoverages(plantations, rougings, filters)
  const groups = groupCoverages(rows, groupBy)
  const headline = headlineOf(rows)
  const [search, setSearch] = useRememberedState(`${viewKey}:search`, '')
  const [groupSort, setGroupSort] = useRememberedState(`${viewKey}:sort`, DEFAULT_GROUP_SORT)
  const [gapSort, setGapSort] = useRememberedState(`${viewKey}:waiting-sort`, DEFAULT_GAP_SORT)
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set())
  const term = search.trim().toLowerCase()
  const matched = groups.filter((group) => group.label.toLowerCase().includes(term))
  const shown = sortFamilies(matched, groupSort)
  const totals = totalsOfFamilies(shown)
  const waitingRows = waitingPlantations(rows)
  const waiting = sortWaitingPlantations(
    waitingRows.filter((row) => matchesCoverageSearch(row, groupBy, term)),
    gapSort,
  )
  const groupLabel = DIMENSION_LABELS[groupBy]
  const searchLabel = `Search by ${groupBy} name`
  const exportFilters = summaryFilterLines(filters, filterRecords, 'Rouged')
  const emptyMessage =
    rows.length > 0 || hasFilters(filters)
      ? 'Nothing matches your search or filters.'
      : `No plantations in season ${season.name} yet.`
  const waitingEmptyMessage =
    waitingRows.length > 0
      ? 'Nothing matches your search or filters.'
      : rows.length > 0
        ? 'Every plantation has at least one rouging round.'
        : hasFilters(filters)
          ? 'Nothing matches your search or filters.'
          : `No plantations in season ${season.name} yet.`

  const toggle = (id: string) => {
    setExpanded((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <SummaryFiltersBar
        contracts={filterRecords}
        filters={filters}
        onChange={setFilters}
        dateLabel="Rouged"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Plantations rouged"
          value={formatNumber(headline.rougedPlantations)}
          hint={`${formatNumber(rows.length)} plantations this season`}
          icon={Bug}
        />
        <StatCard
          label="Acres rouged"
          value={formatDecimal(headline.rougedAcres)}
          hint="Acres planted"
          icon={LandPlot}
        />
        <StatCard
          label="Rounds recorded"
          value={formatNumber(headline.rounds)}
          hint="Rouging rounds"
          icon={Sprout}
        />
        <StatCard
          label="Virus infected removed"
          value={formatDecimal(headline.virusInfectedPlantsRemoved)}
          hint="Plants removed"
          icon={Leaf}
        />
        <StatCard
          label="Off-variety removed"
          value={formatDecimal(headline.offVarietyPlantsRemoved)}
          hint="Plants removed"
          icon={Leaf}
        />
        <StatCard
          label="Planted, not rouged"
          value={formatNumber(headline.waitingPlantations)}
          hint="Plantations waiting for the first round"
          icon={Sprout}
        />
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <SegmentedControl
          label="Show by"
          options={ROUGING_DIMENSIONS.map((value) => ({
            value,
            label: DIMENSION_LABELS[value],
          }))}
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
        <ExportReportButton
          className="lg:ml-auto"
          disabled={shown.length === 0}
          snapshot={() => ({
            title: `Rouging overview by ${groupBy}`,
            subtitle: `Rouging coverage for season ${season.name}.`,
            season: `Season ${season.name}`,
            fileName: `rouging-overview-${season.name}-by-${groupBy}`,
            headers: [
              groupLabel,
              'Farmer',
              'Field',
              'Variety',
              'Plantations',
              'Rouged',
              'Acres rouged',
              'Rounds',
              'Virus infected',
              'Off-variety',
              'Latest round',
            ],
            rows: [
              ...shown.flatMap((group) => [
                {
                  kind: 'group' as const,
                  values: [
                    group.label,
                    null,
                    null,
                    null,
                    group.plantations,
                    group.rougedPlantations,
                    group.rougedAcres,
                    group.rounds,
                    group.virusInfectedPlantsRemoved,
                    group.offVarietyPlantsRemoved,
                    group.latestStart,
                  ],
                },
                ...group.plantationRows.map((row: PlantationCoverage) => ({
                  kind: 'detail' as const,
                  values: [
                    group.label,
                    row.farmer.name,
                    row.fieldName,
                    row.variety.name,
                    1,
                    row.rouged ? 1 : 0,
                    row.rouged ? row.acres : 0,
                    row.rounds,
                    row.virusInfectedPlantsRemoved,
                    row.offVarietyPlantsRemoved,
                    row.latestStart,
                  ],
                })),
              ]),
              {
                kind: 'totals' as const,
                values: [
                  'Total',
                  null,
                  null,
                  null,
                  totals.plantations,
                  totals.rougedPlantations,
                  totals.rougedAcres,
                  totals.rounds,
                  totals.virusInfectedPlantsRemoved,
                  totals.offVarietyPlantsRemoved,
                  null,
                ],
              },
            ],
            filterLines: [
              `Grouped by: ${groupLabel}`,
              ...exportFilters,
              ...(term ? [`Search: ${search.trim()}`] : []),
            ],
            metaLines: [`${shown.length} ${shown.length === 1 ? 'group' : 'groups'}`],
          })}
        />
      </div>

      <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              <SortHead
                columnKey="label"
                label={groupLabel}
                align="start"
                sort={groupSort}
                first="asc"
                className="px-4"
                onSortChange={setGroupSort}
              />
              {GROUP_COLUMNS.map((column) => (
                <SortHead
                  key={column.key}
                  columnKey={column.key}
                  label={column.label}
                  align={column.align}
                  sort={groupSort}
                  first={column.key === 'latestStart' ? 'desc' : 'desc'}
                  className="text-right"
                  onSortChange={setGroupSort}
                />
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={8} className="h-32 text-center text-muted-foreground">
                  {emptyMessage}
                </TableCell>
              </TableRow>
            )}
            {shown.map((group) => (
              <GroupRows
                key={group.id}
                group={group}
                expanded={expanded.has(group.id)}
                onToggle={() => toggle(group.id)}
              />
            ))}
          </TableBody>
          {shown.length > 0 && (
            <TableFooter>
              <TableRow>
                <TableCell className="px-4 font-semibold">Total</TableCell>
                <TableCell className="text-right font-secondary font-semibold tabular-nums">
                  {formatNumber(totals.plantations)}
                </TableCell>
                <TableCell className="text-right font-secondary font-semibold tabular-nums">
                  {formatNumber(totals.rougedPlantations)}
                </TableCell>
                <TableCell className="text-right font-secondary font-semibold tabular-nums">
                  {formatDecimal(totals.rougedAcres)}
                </TableCell>
                <TableCell className="text-right font-secondary font-semibold tabular-nums">
                  {formatNumber(totals.rounds)}
                </TableCell>
                <TableCell className="text-right font-secondary font-semibold tabular-nums">
                  {formatDecimal(totals.virusInfectedPlantsRemoved)}
                </TableCell>
                <TableCell className="text-right font-secondary font-semibold tabular-nums">
                  {formatDecimal(totals.offVarietyPlantsRemoved)}
                </TableCell>
                <TableCell />
              </TableRow>
            </TableFooter>
          )}
        </Table>
      </div>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-medium">Plantations waiting for the first rouging</h2>
          <ExportReportButton
            disabled={waiting.length === 0}
            snapshot={() => ({
              title: 'Plantations waiting for the first rouging',
              subtitle: `Plantations with no rouging in season ${season.name}.`,
              season: `Season ${season.name}`,
              fileName: `rouging-waiting-${season.name}`,
              headers: ['Family', 'Farmer', 'Account number', 'Field', 'Variety', 'Acres', 'Officer'],
              rows: [
                ...waiting.map((row) => ({
                  kind: 'detail' as const,
                  values: [
                    row.farmer.family.name,
                    row.farmer.name,
                    row.farmer.accountNumber,
                    row.fieldName,
                    row.variety.name,
                    row.acres,
                    row.officer,
                  ],
                })),
                {
                  kind: 'totals' as const,
                  values: [
                    'Total',
                    null,
                    null,
                    waiting.length,
                    null,
                    waiting.reduce((sum, row) => sum + row.acres, 0),
                    null,
                  ],
                },
              ],
              filterLines: [...exportFilters, ...(term ? [`Search: ${search.trim()}`] : [])],
              metaLines: [`${waiting.length} ${waiting.length === 1 ? 'plantation' : 'plantations'}`],
            })}
          />
        </div>
        <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50 hover:bg-muted/50">
                <SortHead
                  columnKey="family"
                  label="Family"
                  align="start"
                  sort={gapSort}
                  first="asc"
                  className="px-4"
                  onSortChange={setGapSort}
                />
                <TableHead>Farmer</TableHead>
                <TableHead>Field</TableHead>
                <TableHead>Variety</TableHead>
                <SortHead
                  columnKey="acres"
                  label="Acres"
                  align="end"
                  sort={gapSort}
                  first="desc"
                  className="text-right"
                  onSortChange={setGapSort}
                />
                <TableHead>Officer</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {waiting.length === 0 && (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={6} className="h-20 text-center text-muted-foreground">
                    {waitingEmptyMessage}
                  </TableCell>
                </TableRow>
              )}
              {waiting.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="px-4">{row.farmer.family.name}</TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium">{row.farmer.name}</span>
                      <span className="text-xs text-muted-foreground">{row.farmer.accountNumber}</span>
                    </div>
                  </TableCell>
                  <TableCell>{row.fieldName}</TableCell>
                  <TableCell>{row.variety.name}</TableCell>
                  <TableCell className="text-right font-secondary tabular-nums">
                    {formatDecimal(row.acres)}
                  </TableCell>
                  <TableCell>{row.officer}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>
    </div>
  )
}
