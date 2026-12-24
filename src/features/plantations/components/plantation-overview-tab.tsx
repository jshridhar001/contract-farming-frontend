import { LandPlot, Package, Search, Sprout, TriangleAlert } from 'lucide-react'
import { DataTableColumnHeader } from '@/components/shared/data-table/data-table-column-header'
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { SeedDispatch } from '@/features/dispatch/api/types'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { formatDecimal, formatNumber } from '@/lib/format'
import { useRememberedState } from '@/stores/view-state-store'
import type { FieldPlantation } from '../api/types'
import {
  gapLines,
  groupPlanting,
  headlineOf,
  plantingLines,
  sizeKey,
  sortGapRows,
  sortGroups,
  totalsOfGroups,
  type GapSort,
  type GapSortKey,
  type GroupSort,
  type GroupSortKey,
  type PlantingGroup,
  type PlantingLine,
  type PlantingMeasure,
} from '../lib/overview'
import {
  PLANTATION_DIMENSIONS,
  type PlantationDimension,
  type PlantationUnit,
} from '../search'

const DIMENSION_LABELS: Record<PlantationDimension, string> = {
  farmer: 'Farmer',
  family: 'Family',
  station: 'Station',
  variety: 'Variety',
  size: 'Seed size',
}

const UNIT_LABELS: Record<PlantationUnit, string> = {
  bags: 'Bags',
  acres: 'Acres',
}

const DEFAULT_GROUP_SORT: GroupSort = { key: 'label', direction: 'asc' }
const DEFAULT_GAP_SORT: GapSort = { key: 'gap', direction: 'desc' }

const GROUP_COLUMNS: Array<{ key: GroupSortKey; label: string; align: 'start' | 'end' }> = [
  { key: 'dispatched', label: 'Dispatched', align: 'end' },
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
  unit: PlantationUnit
  groupBy: PlantationDimension
  onUnitChange: (unit: PlantationUnit) => void
  onGroupByChange: (dimension: PlantationDimension) => void
}

const formatQuantity = (value: number, unit: PlantationUnit) =>
  unit === 'bags' ? formatNumber(value) : formatDecimal(value)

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

function GapList({
  title,
  empty,
  rows,
  unit,
  sort,
  onSortChange,
}: {
  title: string
  empty: string
  rows: Array<{ line: PlantingLine; gap: number }>
  unit: PlantationUnit
  sort: GapSort
  onSortChange: (sort: GapSort) => void
}) {
  const textHead = (key: Exclude<GapSortKey, 'gap'>, label: string, className?: string) => (
    <SortHead
      columnKey={key}
      label={label}
      align="start"
      sort={sort}
      first="asc"
      className={className}
      onSortChange={onSortChange}
    />
  )

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-medium">{title}</h2>
      <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              {textHead('farmer', 'Farmer', 'px-4')}
              {textHead('station', 'Station')}
              {textHead('variety', 'Variety')}
              {textHead('seedSize', 'Seed size')}
              <SortHead
                columnKey="gap"
                label={UNIT_LABELS[unit]}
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
                <TableCell colSpan={5} className="h-20 text-center text-muted-foreground">
                  {empty}
                </TableCell>
              </TableRow>
            )}
            {rows.map(({ line, gap }) => (
              <TableRow key={`${line.id}:${title}`}>
                <TableCell className="px-4">
                  <div className="flex flex-col">
                    <span className="font-medium">{line.farmer.name}</span>
                    <span className="text-xs text-muted-foreground">{line.farmer.accountNumber}</span>
                  </div>
                </TableCell>
                <TableCell>{line.farmer.station}</TableCell>
                <TableCell>{line.variety}</TableCell>
                <TableCell>{line.seedSize}</TableCell>
                <TableCell className="text-right font-secondary tabular-nums">
                  {formatQuantity(gap, unit)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  )
}

function OverviewBody({
  season,
  viewKey,
  lines,
  unit,
  groupBy,
  onGroupByChange,
}: {
  season: Season
  viewKey: string
  lines: PlantingLine[]
  unit: PlantationUnit
  groupBy: PlantationDimension
  onGroupByChange: (dimension: PlantationDimension) => void
}) {
  const [search, setSearch] = useRememberedState(`${viewKey}:search`, '')
  const [groupSort, setGroupSort] = useRememberedState(`${viewKey}:sort`, DEFAULT_GROUP_SORT)
  const [remainingSort, setRemainingSort] = useRememberedState(
    `${viewKey}:remaining-sort`,
    DEFAULT_GAP_SORT,
  )
  const [excessSort, setExcessSort] = useRememberedState(`${viewKey}:excess-sort`, DEFAULT_GAP_SORT)
  const headline = headlineOf(lines, unit)
  const groups = groupPlanting(lines, groupBy, unit)
  const term = search.trim().toLowerCase()
  const matched = groups.filter((group) => group.label.toLowerCase().includes(term))
  const shown = sortGroups(matched, groupSort)
  const shownIds = new Set(shown.map((group) => group.id))
  const visibleLines = lines.filter((line) => {
    if (!term) return true
    if (groupBy === 'farmer') return shownIds.has(line.farmer.accountNumber)
    if (groupBy === 'family') return shownIds.has(line.farmer.family.id)
    if (groupBy === 'station') return shownIds.has(line.farmer.station.trim().toLowerCase())
    if (groupBy === 'variety') return shownIds.has(line.variety.trim().toLowerCase())
    return shownIds.has(sizeKey(line.seedSize))
  })
  const totals = totalsOfGroups(shown)
  const remaining = sortGapRows(gapLines(visibleLines, unit, 'remaining'), remainingSort)
  const excess = sortGapRows(gapLines(visibleLines, unit, 'excess'), excessSort)
  const unitLabel = UNIT_LABELS[unit].toLowerCase()

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Dispatched"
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
            if (next !== groupBy) {
              setSearch('')
              setGroupSort(DEFAULT_GROUP_SORT)
            }
            onGroupByChange(next)
          }}
        />
        <InputGroup className="lg:max-w-xs">
          <InputGroupAddon>
            <Search aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            placeholder={`Search by ${DIMENSION_LABELS[groupBy].toLowerCase()}`}
            aria-label={`Search by ${DIMENSION_LABELS[groupBy].toLowerCase()}`}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </InputGroup>
        <ExportReportButton
          className="lg:ml-auto"
          disabled={shown.length === 0}
          snapshot={() => ({
            title: `Plantation overview by ${DIMENSION_LABELS[groupBy].toLowerCase()}`,
            subtitle: `Dispatched and planted ${unitLabel} for season ${season.name}.`,
            season: `Season ${season.name}`,
            fileName: `plantation-overview-${season.name}-${unit}-by-${groupBy}`,
            headers: [
              DIMENSION_LABELS[groupBy],
              'Dispatched',
              'Planted',
              'Remaining to plant',
              'Planted more than received',
            ],
            rows: [
              ...shown.map((group: PlantingGroup) => ({
                kind: 'detail' as const,
                values: [
                  group.hint ? `${group.label} (${group.hint})` : group.label,
                  group.measure.dispatched,
                  group.measure.planted,
                  group.measure.remaining,
                  group.measure.excess,
                ],
              })),
              {
                kind: 'totals' as const,
                values: [
                  'Total',
                  totals.dispatched,
                  totals.planted,
                  totals.remaining,
                  totals.excess,
                ],
              },
            ],
            filterLines: [
              `Unit: ${UNIT_LABELS[unit]}`,
              `Grouped by: ${DIMENSION_LABELS[groupBy]}`,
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
                label={DIMENSION_LABELS[groupBy]}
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
                  {lines.length > 0
                    ? 'Nothing matches your search.'
                    : `No dispatches or plantations in season ${season.name} yet.`}
                </TableCell>
              </TableRow>
            )}
            {shown.map((group) => (
              <TableRow key={group.id}>
                <TableCell className="px-4">
                  <div className="flex flex-col">
                    <span className="font-medium">{group.label}</span>
                    {group.hint && (
                      <span className="text-xs text-muted-foreground">{group.hint}</span>
                    )}
                  </div>
                </TableCell>
                <MeasureCells measure={group.measure} unit={unit} />
              </TableRow>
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
          empty="Every dispatched quantity has been planted."
          rows={remaining}
          unit={unit}
          sort={remainingSort}
          onSortChange={setRemainingSort}
        />
        <GapList
          title="Planted more than received"
          empty="No farmer has planted more than was dispatched."
          rows={excess}
          unit={unit}
          sort={excessSort}
          onSortChange={setExcessSort}
        />
      </div>
    </div>
  )
}

export function PlantationOverviewTab({
  season,
  viewKey,
  plantations,
  dispatches,
  unit,
  groupBy,
  onUnitChange,
  onGroupByChange,
}: PlantationOverviewTabProps) {
  const lines = plantingLines(plantations, dispatches)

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
      <TabsContent value={unit} className="min-w-0">
        <OverviewBody
          season={season}
          viewKey={`${viewKey}:${unit}`}
          lines={lines}
          unit={unit}
          groupBy={groupBy}
          onGroupByChange={onGroupByChange}
        />
      </TabsContent>
    </Tabs>
  )
}
