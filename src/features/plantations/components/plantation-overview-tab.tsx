import { useState } from 'react'
import { ChevronDown, LandPlot, Package, Search, Sprout, TriangleAlert } from 'lucide-react'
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { SeedDispatch } from '@/features/dispatch/api/types'
import type { VarietySeedSize } from '@/features/masters/api/types'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { SummaryFiltersBar } from '@/features/seed-contracts/components/summary-filters-bar'
import {
  EMPTY_FILTERS,
  hasFilters,
  summaryFilterLines,
} from '@/features/seed-contracts/lib/filters'
import type { StockTransfer } from '@/features/stock-transfers/api/types'
import { formatDecimal, formatNumber } from '@/lib/format'
import { useRememberedState } from '@/stores/view-state-store'
import type { FieldPlantation } from '../api/types'
import {
  familyGaps,
  familyHoldings,
  filterablePlantationRecords,
  groupHoldings,
  headlineOf,
  plantingLines,
  sortFamilies,
  sortFamilyGaps,
  totalsOfFamilies,
  type FamilyGap,
  type FamilyHolding,
  type GapSort,
  type GroupSort,
  type GroupSortKey,
  type PlantingLine,
  type PlantingMeasure,
} from '../lib/overview'
import {
  PLANTATION_DIMENSIONS,
  type PlantationDimension,
  type PlantationUnit,
} from '../search'

const UNIT_LABELS: Record<PlantationUnit, string> = {
  bags: 'Bags',
  acres: 'Acres',
}

const DIMENSION_LABELS: Record<PlantationDimension, string> = {
  family: 'Family',
  variety: 'Variety',
  station: 'Station',
}

const DEFAULT_GROUP_SORT: GroupSort = { key: 'label', direction: 'asc' }
const DEFAULT_GAP_SORT: GapSort = { key: 'gap', direction: 'desc' }

const GROUP_COLUMNS: Array<{ key: GroupSortKey; label: string; align: 'start' | 'end' }> = [
  { key: 'dispatched', label: 'Net Received by farmer', align: 'end' },
  { key: 'planted', label: 'Planted', align: 'end' },
  { key: 'remaining', label: 'Remaining to plant', align: 'end' },
  { key: 'excess', label: 'Planted more than received', align: 'end' },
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

type PlantationOverviewTabProps = {
  season: Season
  viewKey: string
  plantations: FieldPlantation[]
  dispatches: SeedDispatch[]
  transfers: StockTransfer[]
  sizes: VarietySeedSize[]
  unit: PlantationUnit
  onUnitChange: (unit: PlantationUnit) => void
  groupBy: PlantationDimension
  onGroupByChange: (groupBy: PlantationDimension) => void
}

const formatQuantity = (value: number, unit: PlantationUnit) =>
  unit === 'bags' ? formatNumber(value) : formatDecimal(value)

const lineQuantity = (line: PlantingLine, unit: PlantationUnit) =>
  unit === 'bags'
    ? { dispatched: line.dispatchedBags, planted: line.plantedBags }
    : { dispatched: line.dispatchedAcres, planted: line.plantedAcres }

function MeasureCells({ measure, unit }: { measure: PlantingMeasure; unit: PlantationUnit }) {
  return (
    <>
      <TableCell className="text-right font-secondary tabular-nums">
        {formatQuantity(measure.dispatched, unit)}
      </TableCell>
      <TableCell className="text-right font-secondary tabular-nums">
        {formatQuantity(measure.planted, unit)}
      </TableCell>
      <TableCell className="text-right font-secondary tabular-nums">
        {formatQuantity(measure.remaining, unit)}
      </TableCell>
      <TableCell className="text-right font-secondary tabular-nums">
        {formatQuantity(measure.excess, unit)}
      </TableCell>
    </>
  )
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

const gapTotal = (rows: ReadonlyArray<FamilyGap>) =>
  Math.round(rows.reduce((sum, row) => sum + row.gap, 0) * 100) / 100

function GapList({
  title,
  empty,
  rows,
  unit,
  sort,
  onSortChange,
  season,
  search,
  filterLines,
  fileName,
}: {
  title: string
  empty: string
  rows: FamilyGap[]
  unit: PlantationUnit
  sort: GapSort
  onSortChange: (sort: GapSort) => void
  season: Season
  search: string
  filterLines: string[]
  fileName: string
}) {
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set())
  const total = gapTotal(rows)
  const term = search.trim()

  const toggle = (id: string) => {
    setExpanded((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-medium">{title}</h2>
        <ExportReportButton
          disabled={rows.length === 0}
          snapshot={() => ({
            title,
            subtitle: `${title} ${UNIT_LABELS[unit].toLowerCase()} for season ${season.name}.`,
            season: `Season ${season.name}`,
            fileName,
            headers: [
              'Family',
              'Farmer',
              'Account number',
              'Station',
              'Variety',
              'Seed size',
              'Net Received by farmer',
              'Planted',
              title,
            ],
            rows: [
              ...rows.flatMap(({ holding, gap }) => [
                {
                  kind: 'group' as const,
                  values: [
                    holding.label,
                    null,
                    null,
                    null,
                    null,
                    null,
                    holding.measure.dispatched,
                    holding.measure.planted,
                    gap,
                  ],
                },
                ...holding.lines.map((line) => {
                  const quantity = lineQuantity(line, unit)
                  return {
                    kind: 'detail' as const,
                    values: [
                      holding.label,
                      line.farmer.name,
                      line.farmer.accountNumber,
                      line.farmer.station.name,
                      line.variety.name,
                      line.seedSize.name,
                      quantity.dispatched,
                      quantity.planted,
                      null,
                    ],
                  }
                }),
              ]),
              {
                kind: 'totals' as const,
                values: ['Total', null, null, null, null, null, null, null, total],
              },
            ],
            filterLines: [
              `Unit: ${UNIT_LABELS[unit]}`,
              ...filterLines,
              ...(term ? [`Search: ${term}`] : []),
            ],
            metaLines: [`${rows.length} ${rows.length === 1 ? 'family' : 'families'}`],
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
                sort={sort}
                first="asc"
                className="px-4"
                onSortChange={onSortChange}
              />
              <TableHead>Variety</TableHead>
              <TableHead>Seed size</TableHead>
              <TableHead className="text-right">Net Received by farmer</TableHead>
              <TableHead className="text-right">Planted</TableHead>
              <SortHead
                columnKey="gap"
                label={title}
                align="end"
                sort={sort}
                first="desc"
                className="text-right"
                onSortChange={onSortChange}
              />
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={6} className="h-20 text-center text-muted-foreground">
                  {empty}
                </TableCell>
              </TableRow>
            )}
            {rows.map((row) => (
              <GapFamilyRows
                key={`${row.holding.id}:${title}`}
                row={row}
                unit={unit}
                expanded={expanded.has(row.holding.id)}
                onToggle={() => toggle(row.holding.id)}
              />
            ))}
          </TableBody>
          {rows.length > 0 && (
            <TableFooter>
              <TableRow>
                <TableCell className="px-4 font-semibold" colSpan={5}>
                  Total
                </TableCell>
                <TableCell className="text-right font-secondary font-semibold tabular-nums">
                  {formatQuantity(total, unit)}
                </TableCell>
              </TableRow>
            </TableFooter>
          )}
        </Table>
      </div>
    </section>
  )
}

function GapFamilyRows({
  row,
  unit,
  expanded,
  onToggle,
}: {
  row: FamilyGap
  unit: PlantationUnit
  expanded: boolean
  onToggle: () => void
}) {
  const { holding, gap } = row
  return (
    <>
      <TableRow className="bg-secondary hover:bg-secondary">
        <TableCell className="px-4">
          <div className="flex items-center gap-2">
            <ExpandButton expanded={expanded} label={holding.label} onToggle={onToggle} />
            <span className="font-medium">{holding.label}</span>
            <Badge variant="outline" className="tabular-nums">
              {formatNumber(holding.farmers.length)}
            </Badge>
          </div>
        </TableCell>
        <TableCell />
        <TableCell />
        <TableCell className="text-right font-secondary tabular-nums">
          {formatQuantity(holding.measure.dispatched, unit)}
        </TableCell>
        <TableCell className="text-right font-secondary tabular-nums">
          {formatQuantity(holding.measure.planted, unit)}
        </TableCell>
        <TableCell className="text-right font-secondary font-medium tabular-nums">
          {formatQuantity(gap, unit)}
        </TableCell>
      </TableRow>
      {expanded &&
        holding.lines.map((line) => {
          const quantity = lineQuantity(line, unit)
          return (
            <TableRow key={line.id}>
              <TableCell className="px-4">
                <div className="flex flex-col pl-8">
                  <span className="font-medium">{line.farmer.name}</span>
                  <span className="text-xs text-muted-foreground">{line.farmer.accountNumber}</span>
                </div>
              </TableCell>
              <TableCell>{line.variety.name}</TableCell>
              <TableCell>{line.seedSize.name}</TableCell>
              <TableCell className="text-right font-secondary tabular-nums">
                {formatQuantity(quantity.dispatched, unit)}
              </TableCell>
              <TableCell className="text-right font-secondary tabular-nums">
                {formatQuantity(quantity.planted, unit)}
              </TableCell>
              <TableCell />
            </TableRow>
          )
        })}
    </>
  )
}

function OverviewBody({
  season,
  viewKey,
  lines,
  unit,
  groupBy,
  onGroupByChange,
  filterRecords,
  filters,
}: {
  season: Season
  viewKey: string
  lines: PlantingLine[]
  unit: PlantationUnit
  groupBy: PlantationDimension
  onGroupByChange: (groupBy: PlantationDimension) => void
  filterRecords: ReturnType<typeof filterablePlantationRecords>
  filters: typeof EMPTY_FILTERS
}) {
  const families = familyHoldings(lines, unit)
  const groups = groupHoldings(lines, unit, groupBy)
  const [search, setSearch] = useRememberedState(`${viewKey}:search`, '')
  const [groupSort, setGroupSort] = useRememberedState(`${viewKey}:sort`, DEFAULT_GROUP_SORT)
  const [remainingSort, setRemainingSort] = useRememberedState(
    `${viewKey}:family-remaining-sort`,
    DEFAULT_GAP_SORT,
  )
  const [excessSort, setExcessSort] = useRememberedState(
    `${viewKey}:family-excess-sort`,
    DEFAULT_GAP_SORT,
  )
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set())
  const headline = headlineOf(families)
  const term = search.trim().toLowerCase()
  const matched = groups.filter((group) => group.label.toLowerCase().includes(term))
  const shown = sortFamilies(matched, groupSort)
  const totals = totalsOfFamilies(shown)
  const familyTerm = groupBy === 'family' ? term : ''
  const matchedFamilies = families.filter((family) =>
    family.label.toLowerCase().includes(familyTerm),
  )
  const remaining = sortFamilyGaps(familyGaps(matchedFamilies, 'remaining'), remainingSort)
  const excess = sortFamilyGaps(familyGaps(matchedFamilies, 'excess'), excessSort)
  const unitLabel = UNIT_LABELS[unit].toLowerCase()
  const groupLabel = DIMENSION_LABELS[groupBy]
  const searchLabel = `Search by ${groupBy} name`
  const exportFilters = summaryFilterLines(filters, filterRecords, 'Planted')
  const emptyMessage =
    lines.length > 0 || hasFilters(filters)
      ? 'Nothing matches your search or filters.'
      : `No dispatches or plantations in season ${season.name} yet.`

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
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Net Received by farmer"
          value={formatQuantity(headline.dispatched, unit)}
          hint={UNIT_LABELS[unit]}
          icon={Package}
        />
        <StatCard
          label="Planted"
          value={formatQuantity(headline.planted, unit)}
          hint={UNIT_LABELS[unit]}
          icon={Sprout}
        />
        <StatCard
          label="Remaining to plant"
          value={formatQuantity(headline.remaining, unit)}
          hint={UNIT_LABELS[unit]}
          icon={LandPlot}
        />
        <StatCard
          label="Planted more than received"
          value={formatQuantity(headline.excess, unit)}
          hint={UNIT_LABELS[unit]}
          icon={TriangleAlert}
        />
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <SegmentedControl
          label="Show by"
          options={PLANTATION_DIMENSIONS.map((value) => ({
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
            title: `Plantation overview by ${groupBy}`,
            subtitle: `Net Received by farmer and planted ${unitLabel} for season ${season.name}.`,
            season: `Season ${season.name}`,
            fileName: `plantation-overview-${season.name}-${unit}-by-${groupBy}`,
            headers: [
              groupLabel,
              'Farmer',
              'Account number',
              'Variety',
              'Seed size',
              'Net Received by farmer',
              'Planted',
              'Remaining to plant',
              'Planted more than received',
            ],
            rows: [
              ...shown.flatMap((group: FamilyHolding) => [
                {
                  kind: 'group' as const,
                  values: [
                    group.label,
                    null,
                    null,
                    null,
                    null,
                    group.measure.dispatched,
                    group.measure.planted,
                    group.measure.remaining,
                    group.measure.excess,
                  ],
                },
                ...(groupBy === 'family'
                  ? group.farmers.map((farmer) => ({
                      kind: 'detail' as const,
                      values: [
                        group.label,
                        farmer.farmer.name,
                        farmer.farmer.accountNumber,
                        null,
                        null,
                        farmer.dispatched,
                        farmer.planted,
                        null,
                        null,
                      ],
                    }))
                  : group.lines.map((line) => {
                      const quantity = lineQuantity(line, unit)
                      return {
                        kind: 'detail' as const,
                        values: [
                          group.label,
                          line.farmer.name,
                          line.farmer.accountNumber,
                          line.variety.name,
                          line.seedSize.name,
                          quantity.dispatched,
                          quantity.planted,
                          null,
                          null,
                        ],
                      }
                    })),
              ]),
              {
                kind: 'totals' as const,
                values: [
                  'Total',
                  null,
                  null,
                  null,
                  null,
                  totals.dispatched,
                  totals.planted,
                  totals.remaining,
                  totals.excess,
                ],
              },
            ],
            filterLines: [
              `Unit: ${UNIT_LABELS[unit]}`,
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
                  first="desc"
                  className="text-right"
                  onSortChange={setGroupSort}
                />
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                  {emptyMessage}
                </TableCell>
              </TableRow>
            )}
            {shown.map((group) => (
              <GroupRows
                key={group.id}
                group={group}
                groupBy={groupBy}
                unit={unit}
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
                  {formatQuantity(totals.dispatched, unit)}
                </TableCell>
                <TableCell className="text-right font-secondary font-semibold tabular-nums">
                  {formatQuantity(totals.planted, unit)}
                </TableCell>
                <TableCell className="text-right font-secondary font-semibold tabular-nums">
                  {formatQuantity(totals.remaining, unit)}
                </TableCell>
                <TableCell className="text-right font-secondary font-semibold tabular-nums">
                  {formatQuantity(totals.excess, unit)}
                </TableCell>
              </TableRow>
            </TableFooter>
          )}
        </Table>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <GapList
          title="Still to plant"
          empty="Every received quantity has been planted."
          rows={remaining}
          unit={unit}
          sort={remainingSort}
          onSortChange={setRemainingSort}
          season={season}
          search={groupBy === 'family' ? search : ''}
          filterLines={exportFilters}
          fileName={`plantation-still-to-plant-${season.name}-${unit}`}
        />
        <GapList
          title="Planted more than received"
          empty="No family has planted more than was received."
          rows={excess}
          unit={unit}
          sort={excessSort}
          onSortChange={setExcessSort}
          season={season}
          search={groupBy === 'family' ? search : ''}
          filterLines={exportFilters}
          fileName={`plantation-planted-more-${season.name}-${unit}`}
        />
      </div>
    </div>
  )
}

function GroupRows({
  group,
  groupBy,
  unit,
  expanded,
  onToggle,
}: {
  group: FamilyHolding
  groupBy: PlantationDimension
  unit: PlantationUnit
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
        <MeasureCells measure={group.measure} unit={unit} />
      </TableRow>
      {expanded &&
        (groupBy === 'family'
          ? group.farmers.map((farmer) => (
              <TableRow key={farmer.id}>
                <TableCell className="px-4">
                  <div className="flex flex-col pl-8">
                    <span className="font-medium">{farmer.farmer.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {farmer.farmer.accountNumber}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-right font-secondary tabular-nums">
                  {formatQuantity(farmer.dispatched, unit)}
                </TableCell>
                <TableCell className="text-right font-secondary tabular-nums">
                  {formatQuantity(farmer.planted, unit)}
                </TableCell>
                <TableCell />
                <TableCell />
              </TableRow>
            ))
          : group.lines.map((line) => {
              const quantity = lineQuantity(line, unit)
              return (
                <TableRow key={line.id}>
                  <TableCell className="px-4">
                    <div className="flex flex-col pl-8">
                      <span className="font-medium">{line.farmer.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {line.farmer.accountNumber} · {line.variety.name} · {line.seedSize.name}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-secondary tabular-nums">
                    {formatQuantity(quantity.dispatched, unit)}
                  </TableCell>
                  <TableCell className="text-right font-secondary tabular-nums">
                    {formatQuantity(quantity.planted, unit)}
                  </TableCell>
                  <TableCell />
                  <TableCell />
                </TableRow>
              )
            }))}
    </>
  )
}

export function PlantationOverviewTab({
  season,
  viewKey,
  plantations,
  dispatches,
  transfers,
  sizes,
  unit,
  onUnitChange,
  groupBy,
  onGroupByChange,
}: PlantationOverviewTabProps) {
  const [filters, setFilters] = useRememberedState(`${viewKey}:filters`, EMPTY_FILTERS)
  const filterRecords = filterablePlantationRecords(plantations, dispatches, transfers)
  const lines = plantingLines(plantations, dispatches, transfers, sizes, filters)

  return (
    <Tabs
      value={unit}
      onValueChange={(value) => {
        if (value === 'bags' || value === 'acres') onUnitChange(value)
      }}
      className="gap-4"
    >
      <TabsList className="w-full sm:w-fit">
        <TabsTrigger value="bags" className="px-3">
          Bags
        </TabsTrigger>
        <TabsTrigger value="acres" className="px-3">
          Acres
        </TabsTrigger>
      </TabsList>
      <SummaryFiltersBar
        contracts={filterRecords}
        filters={filters}
        onChange={setFilters}
        dateLabel="Planted"
      />
      <TabsContent value={unit} className="min-w-0">
        <OverviewBody
          season={season}
          viewKey={`${viewKey}:${unit}`}
          lines={lines}
          unit={unit}
          groupBy={groupBy}
          onGroupByChange={onGroupByChange}
          filterRecords={filterRecords}
          filters={filters}
        />
      </TabsContent>
    </Tabs>
  )
}
