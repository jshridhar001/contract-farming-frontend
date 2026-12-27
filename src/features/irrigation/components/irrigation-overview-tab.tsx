import { useState } from 'react'
import { ChevronDown, Droplets, LandPlot, Search, Sprout, Waves } from 'lucide-react'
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
import type { FarmerField } from '@/features/fields/api/types'
import type { FieldPlantation } from '@/features/plantations/api/types'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { SummaryFiltersBar } from '@/features/seed-contracts/components/summary-filters-bar'
import {
  EMPTY_FILTERS,
  hasFilters,
  summaryFilterLines,
} from '@/features/seed-contracts/lib/filters'
import { formatDecimal, formatNumber } from '@/lib/format'
import { useRememberedState } from '@/stores/view-state-store'
import type { FieldIrrigation } from '../api/types'
import {
  fieldCoverages,
  filterableIrrigationRecords,
  groupCoverages,
  headlineOf,
  matchesCoverageSearch,
  sortFamilies,
  sortWaitingFields,
  totalsOfFamilies,
  waitingFields,
  type FamilyCoverage,
  type FieldCoverage,
  type GapSort,
  type GroupSort,
  type GroupSortKey,
} from '../lib/overview'
import { IRRIGATION_DIMENSIONS, type IrrigationDimension } from '../search'

const DIMENSION_LABELS: Record<IrrigationDimension, string> = {
  family: 'Family',
  variety: 'Variety',
  station: 'Station',
}

const DEFAULT_GROUP_SORT: GroupSort = { key: 'label', direction: 'asc' }
const DEFAULT_GAP_SORT: GapSort = { key: 'acres', direction: 'desc' }

const GROUP_COLUMNS: Array<{ key: GroupSortKey; label: string; align: 'start' | 'end' }> = [
  { key: 'fields', label: 'Fields', align: 'end' },
  { key: 'irrigatedFields', label: 'Irrigated fields', align: 'end' },
  { key: 'irrigatedAcres', label: 'Acres irrigated', align: 'end' },
  { key: 'cycles', label: 'Cycles', align: 'end' },
  { key: 'latestCycle', label: 'Latest cycle', align: 'end' },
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

function cycleLabel(value: number | null) {
  return value === null ? '—' : formatNumber(value)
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
  fields,
  irrigatedFields,
  irrigatedAcres,
  cycles,
  latestCycle,
}: {
  fields: number
  irrigatedFields: number
  irrigatedAcres: number
  cycles: number
  latestCycle: number | null
}) {
  return (
    <>
      <TableCell className="text-right font-secondary tabular-nums">{formatNumber(fields)}</TableCell>
      <TableCell className="text-right font-secondary tabular-nums">
        {formatNumber(irrigatedFields)}
      </TableCell>
      <TableCell className="text-right font-secondary tabular-nums">
        {formatDecimal(irrigatedAcres)}
      </TableCell>
      <TableCell className="text-right font-secondary tabular-nums">{formatNumber(cycles)}</TableCell>
      <TableCell className="text-right font-secondary tabular-nums">{cycleLabel(latestCycle)}</TableCell>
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
          fields={group.fields}
          irrigatedFields={group.irrigatedFields}
          irrigatedAcres={group.irrigatedAcres}
          cycles={group.cycles}
          latestCycle={group.latestCycle}
        />
      </TableRow>
      {expanded &&
        group.fieldRows.map((row) => (
          <TableRow key={`${group.id}:${row.id}`}>
            <TableCell className="px-4">
              <div className="flex flex-col pl-8">
                <span className="font-medium">{row.fieldName}</span>
                <span className="text-xs text-muted-foreground">
                  {row.farmer.name} · {row.farmer.accountNumber}
                </span>
              </div>
            </TableCell>
            <TableCell className="text-right font-secondary tabular-nums">1</TableCell>
            <TableCell className="text-right font-secondary tabular-nums">
              {row.irrigated ? '1' : '0'}
            </TableCell>
            <TableCell className="text-right font-secondary tabular-nums">
              {row.irrigated ? formatDecimal(row.acres) : formatDecimal(0)}
            </TableCell>
            <TableCell className="text-right font-secondary tabular-nums">
              {formatNumber(row.cycles)}
            </TableCell>
            <TableCell className="text-right font-secondary tabular-nums">
              {cycleLabel(row.latestCycle)}
            </TableCell>
          </TableRow>
        ))}
    </>
  )
}

type IrrigationOverviewTabProps = {
  season: Season
  viewKey: string
  fields: FarmerField[]
  plantations: FieldPlantation[]
  irrigations: FieldIrrigation[]
  groupBy: IrrigationDimension
  onGroupByChange: (groupBy: IrrigationDimension) => void
}

export function IrrigationOverviewTab({
  season,
  viewKey,
  fields,
  plantations,
  irrigations,
  groupBy,
  onGroupByChange,
}: IrrigationOverviewTabProps) {
  const [filters, setFilters] = useRememberedState(`${viewKey}:filters`, EMPTY_FILTERS)
  const filterRecords = filterableIrrigationRecords(fields, plantations)
  const rows = fieldCoverages(fields, plantations, irrigations, filters)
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
  const waitingRows = waitingFields(rows)
  const waiting = sortWaitingFields(
    waitingRows.filter((row) => matchesCoverageSearch(row, groupBy, term)),
    gapSort,
  )
  const groupLabel = DIMENSION_LABELS[groupBy]
  const searchLabel = `Search by ${groupBy} name`
  const exportFilters = summaryFilterLines(filters, filterRecords, 'Irrigated')
  const emptyMessage =
    rows.length > 0 || hasFilters(filters)
      ? 'Nothing matches your search or filters.'
      : `No fields in season ${season.name} yet.`
  const waitingEmptyMessage =
    waitingRows.length > 0
      ? 'Nothing matches your search or filters.'
      : rows.some((row) => row.planted)
        ? 'Every planted field has at least one irrigation cycle.'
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
        dateLabel="Irrigated"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Fields irrigated"
          value={formatNumber(headline.irrigatedFields)}
          hint={`${formatNumber(rows.length)} fields this season`}
          icon={Droplets}
        />
        <StatCard
          label="Acres irrigated"
          value={formatDecimal(headline.irrigatedAcres)}
          hint="Acres"
          icon={LandPlot}
        />
        <StatCard
          label="Cycles recorded"
          value={formatNumber(headline.cycles)}
          hint="Watering cycles"
          icon={Waves}
        />
        <StatCard
          label="Planted, not irrigated"
          value={formatNumber(headline.waitingFields)}
          hint="Fields waiting for the first cycle"
          icon={Sprout}
        />
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <SegmentedControl
          label="Show by"
          options={IRRIGATION_DIMENSIONS.map((value) => ({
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
            title: `Irrigation overview by ${groupBy}`,
            subtitle: `Irrigation coverage for season ${season.name}.`,
            season: `Season ${season.name}`,
            fileName: `irrigation-overview-${season.name}-by-${groupBy}`,
            headers: [
              groupLabel,
              'Farmer',
              'Account number',
              'Field',
              'Fields',
              'Irrigated fields',
              'Acres irrigated',
              'Cycles',
              'Latest cycle',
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
                    group.fields,
                    group.irrigatedFields,
                    group.irrigatedAcres,
                    group.cycles,
                    group.latestCycle,
                  ],
                },
                ...group.fieldRows.map((row: FieldCoverage) => ({
                  kind: 'detail' as const,
                  values: [
                    group.label,
                    row.farmer.name,
                    row.farmer.accountNumber,
                    row.fieldName,
                    1,
                    row.irrigated ? 1 : 0,
                    row.irrigated ? row.acres : 0,
                    row.cycles,
                    row.latestCycle,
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
                  totals.fields,
                  totals.irrigatedFields,
                  totals.irrigatedAcres,
                  totals.cycles,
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
                <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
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
                  {formatNumber(totals.fields)}
                </TableCell>
                <TableCell className="text-right font-secondary font-semibold tabular-nums">
                  {formatNumber(totals.irrigatedFields)}
                </TableCell>
                <TableCell className="text-right font-secondary font-semibold tabular-nums">
                  {formatDecimal(totals.irrigatedAcres)}
                </TableCell>
                <TableCell className="text-right font-secondary font-semibold tabular-nums">
                  {formatNumber(totals.cycles)}
                </TableCell>
                <TableCell />
              </TableRow>
            </TableFooter>
          )}
        </Table>
      </div>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-medium">Planted fields waiting for the first watering</h2>
          <ExportReportButton
            disabled={waiting.length === 0}
            snapshot={() => ({
              title: 'Planted fields waiting for the first watering',
              subtitle: `Planted fields with no irrigation in season ${season.name}.`,
              season: `Season ${season.name}`,
              fileName: `irrigation-waiting-${season.name}`,
              headers: ['Family', 'Farmer', 'Account number', 'Field', 'Acres', 'Officer'],
              rows: [
                ...waiting.map((row) => ({
                  kind: 'detail' as const,
                  values: [
                    row.farmer.family.name,
                    row.farmer.name,
                    row.farmer.accountNumber,
                    row.fieldName,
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
                    waiting.reduce((sum, row) => sum + row.acres, 0),
                    null,
                  ],
                },
              ],
              filterLines: [
                ...exportFilters,
                ...(term ? [`Search: ${search.trim()}`] : []),
              ],
              metaLines: [`${waiting.length} ${waiting.length === 1 ? 'field' : 'fields'}`],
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
                  <TableCell colSpan={5} className="h-20 text-center text-muted-foreground">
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
