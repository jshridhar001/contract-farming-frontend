import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { CircleAlert, LandPlot, Package, Search } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { SeasonGate } from '@/components/shared/season-gate'
import { SegmentedControl } from '@/components/shared/segmented-control'
import { StatCard } from '@/components/shared/stat-card'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { listSampleDispatches } from '@/features/dispatch/api/mock-data'
import type { SeedDispatch } from '@/features/dispatch/api/types'
import { mockDelay } from '@/lib/mock'
import { localDayKey } from '@/features/farmers/components/farmer-table/labels'
import { seasonsQueryOptions, type Season } from '@/features/seasons/api/seasons.queries'
import { formatDecimal, formatNumber } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useRememberedState } from '@/stores/view-state-store'
import { useSelectedSeason } from '@/stores/session-store'
import {
  ACRES_VIEW_COLUMNS,
  farmerSupplies,
  groupSupplies,
  headlineOf,
  SUMMARY_COLUMNS,
  type FarmerSupply,
  type SummaryGroup,
  type UnitPosition,
} from '../lib/summary'
import {
  SUMMARY_DIMENSIONS,
  type SeedSupplySummarySearch,
  type SummaryDimension,
  type SummaryUnit,
} from '../schemas'
import { FarmerSheet } from './farmer-sheet'

const DIMENSION_LABELS: Record<SummaryDimension, string> = {
  farmer: 'Farmer',
  family: 'Family',
  variety: 'Variety',
  station: 'Station',
}

function DualValue({ acres, bags }: { acres: number; bags: number }) {
  return (
    <span className="flex flex-col gap-0.5">
      <span>{formatDecimal(acres)} acres</span>
      <span className="text-lg font-medium text-muted-foreground">{formatNumber(bags)} bags</span>
    </span>
  )
}

const Dash = () => <span className="font-normal text-muted-foreground">–</span>

const addPositions = (left: UnitPosition, right: UnitPosition): UnitPosition => ({
  contracted: left.contracted + right.contracted,
  requested: left.requested + right.requested,
  dispatched: left.dispatched + right.dispatched,
  transferIn: left.transferIn + right.transferIn,
  transferOut: left.transferOut + right.transferOut,
  net: left.net + right.net,
  awaiting: left.awaiting + right.awaiting,
})

const sumShown = (
  groups: SummaryGroup[],
  key: 'acres' | 'bags' | 'bagsAsAcres' | 'totalAcres',
): UnitPosition | null =>
  groups.reduce<UnitPosition | null>((total, group) => {
    const position = group[key]
    if (!position) return total
    if (!total) return { ...position }
    return addPositions(total, position)
  }, null)

type SummaryPageProps = {
  search: SeedSupplySummarySearch
  onSearchChange: (patch: SeedSupplySummarySearch) => void
}

export function SeedSupplySummaryPage({ search, onSearchChange }: SummaryPageProps) {
  const selectedSeason = useSelectedSeason()
  const { data: seasons } = useQuery(seasonsQueryOptions())
  const season = seasons?.find((candidate) => candidate.name === selectedSeason)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Seed supply summary"
        description={
          season
            ? `Contracted, requested, dispatched and held after transfers for season ${selectedSeason}.`
            : 'Contracted, requested, dispatched and held after transfers.'
        }
      />
      <SeasonGate missingDescription="The seed supply summary belongs to a season. Create the season to see it.">
        {(current) => (
          <SeasonSummary season={current} search={search} onSearchChange={onSearchChange} />
        )}
      </SeasonGate>
    </div>
  )
}

function SeasonSummary({
  season,
  search,
  onSearchChange,
}: SummaryPageProps & { season: Season }) {
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: ['seed-supply-summary-dispatches', season.id],
    queryFn: () => mockDelay(listSampleDispatches(season.id, Number(season.startDate.slice(0, 4)))),
  })

  if (!data) {
    if (!error) {
      return (
        <div className="flex flex-col gap-4" role="status" aria-label="Loading the seed supply summary">
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      )
    }
    return (
      <div className="flex flex-col items-start gap-3">
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Could not load the seed supply summary</AlertTitle>
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
        <Button variant="outline" disabled={isFetching} onClick={() => void refetch()}>
          {isFetching ? 'Trying again…' : 'Try again'}
        </Button>
      </div>
    )
  }

  return (
    <SummaryContent
      season={season}
      dispatches={data}
      groupBy={search.by ?? 'farmer'}
      unit={search.unit ?? 'acres'}
      onSearchChange={onSearchChange}
    />
  )
}

function SummaryContent({
  season,
  dispatches,
  groupBy,
  unit,
  onSearchChange,
}: {
  season: Season
  dispatches: SeedDispatch[]
  groupBy: SummaryDimension
  unit: SummaryUnit
  onSearchChange: (patch: SeedSupplySummarySearch) => void
}) {
  const [today] = useState(() => localDayKey(new Date().toISOString()))
  const [search, setSearch] = useRememberedState(`supply-summary:${season.id}:search`, '')
  const [openFarmer, setOpenFarmer] = useState<FarmerSupply | null>(null)
  const startYear = Number(season.startDate.slice(0, 4))
  const farmers = farmerSupplies(startYear, dispatches, today)
  const headline = headlineOf(farmers)
  const groups = groupSupplies(farmers, groupBy, startYear, dispatches, today)
  const term = search.trim().toLowerCase()
  const shown = groups.filter((group) => group.label.toLowerCase().includes(term))
  const totals = {
    acres: sumShown(shown, 'acres'),
    bags: sumShown(shown, 'bags'),
    bagsAsAcres: sumShown(shown, 'bagsAsAcres'),
    totalAcres: sumShown(shown, 'totalAcres'),
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Contracted"
          value={<DualValue acres={headline.contractedAcres} bags={headline.contractedBags} />}
          icon={LandPlot}
        />
        <StatCard
          label="Requested"
          value={<DualValue acres={headline.requestedAcres} bags={headline.requestedBags} />}
          icon={Package}
        />
        <StatCard
          label="Dispatched"
          value={<DualValue acres={headline.dispatchedAcres} bags={headline.dispatchedBags} />}
        />
        <StatCard
          label="Net with farmer"
          value={<DualValue acres={headline.netAcres} bags={headline.netBags} />}
          hint="After stock transfers"
        />
        <StatCard
          label="Awaiting dispatch"
          value={<DualValue acres={headline.awaitingAcres} bags={headline.awaitingBags} />}
        />
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <SegmentedControl
          label="Show by"
          options={SUMMARY_DIMENSIONS.map((value) => ({ value, label: DIMENSION_LABELS[value] }))}
          value={groupBy}
          onChange={(by) => onSearchChange({ by: by === 'farmer' ? undefined : by })}
        />
        <SegmentedControl
          label="Unit"
          options={[
            { value: 'acres', label: 'Acres' },
            { value: 'bags', label: 'Bags' },
          ]}
          value={unit}
          onChange={(next) => onSearchChange({ unit: next === 'acres' ? undefined : next })}
        />
        <InputGroup className="lg:max-w-xs">
          <InputGroupAddon>
            <Search aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            placeholder={`Search by ${groupBy} name`}
            aria-label={`Search by ${groupBy} name`}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </InputGroup>
      </div>

      <SummaryTable
        groupBy={groupBy}
        unit={unit}
        groups={shown}
        totals={totals}
        onOpenFarmer={groupBy === 'farmer' ? setOpenFarmer : undefined}
        farmers={farmers}
      />

      <FarmerSheet supply={openFarmer} dispatches={dispatches} onClose={() => setOpenFarmer(null)} />
    </div>
  )
}

function SummaryTable({
  groupBy,
  unit,
  groups,
  totals,
  onOpenFarmer,
  farmers,
}: {
  groupBy: SummaryDimension
  unit: SummaryUnit
  groups: SummaryGroup[]
  totals: {
    acres: UnitPosition | null
    bags: UnitPosition | null
    bagsAsAcres: UnitPosition | null
    totalAcres: UnitPosition | null
  }
  onOpenFarmer?: (farmer: FarmerSupply) => void
  farmers: FarmerSupply[]
}) {
  const acresView = unit === 'acres'
  const columnCount = acresView ? 1 + SUMMARY_COLUMNS.length * ACRES_VIEW_COLUMNS.length : 8

  return (
    <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
      <Table>
        <TableHeader>
          {acresView ? (
            <>
              <TableRow className="bg-muted/50 hover:bg-muted/50">
                <TableHead rowSpan={2} className="px-4 align-bottom">
                  {DIMENSION_LABELS[groupBy]}
                </TableHead>
                {SUMMARY_COLUMNS.map((column) => (
                  <TableHead key={column.key} colSpan={3} className="border-l text-center">
                    {column.label}
                  </TableHead>
                ))}
              </TableRow>
              <TableRow className="bg-muted/50 hover:bg-muted/50">
                {SUMMARY_COLUMNS.flatMap((column) =>
                  ACRES_VIEW_COLUMNS.map((view, index) => (
                    <TableHead
                      key={`${column.key}.${view.key}`}
                      className={cn('text-right', index === 0 && 'border-l')}
                    >
                      {view.label}
                    </TableHead>
                  )),
                )}
              </TableRow>
            </>
          ) : (
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              <TableHead className="px-4">{DIMENSION_LABELS[groupBy]}</TableHead>
              {SUMMARY_COLUMNS.map((column) => (
                <TableHead key={column.key} className="text-right">
                  {column.label}
                </TableHead>
              ))}
            </TableRow>
          )}
        </TableHeader>
        <TableBody>
          {groups.length === 0 && (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={columnCount} className="h-32 text-center text-muted-foreground">
                Nothing matches your search.
              </TableCell>
            </TableRow>
          )}
          {groups.map((group) => {
            const farmer = farmers.find((item) => item.farmer.id === group.id)
            return (
              <TableRow
                key={group.id}
                className={onOpenFarmer && farmer ? 'cursor-pointer' : undefined}
                onClick={() => {
                  if (onOpenFarmer && farmer) onOpenFarmer(farmer)
                }}
              >
                <TableCell className="px-4">
                  <div className="flex flex-col">
                    <span className="font-medium">{group.label}</span>
                    {group.hint && <span className="text-xs text-muted-foreground">{group.hint}</span>}
                  </div>
                </TableCell>
                {acresView
                  ? SUMMARY_COLUMNS.flatMap((column) =>
                      ACRES_VIEW_COLUMNS.map((view, index) => {
                        const position = group[view.key]
                        return (
                          <TableCell
                            key={`${column.key}.${view.key}`}
                            className={cn(
                              'text-right font-secondary tabular-nums',
                              index === 0 && 'border-l',
                              (view.key === 'totalAcres' || column.key === 'awaiting') &&
                                'font-semibold',
                            )}
                          >
                            {position ? formatDecimal(position[column.key]) : <Dash />}
                          </TableCell>
                        )
                      }),
                    )
                  : SUMMARY_COLUMNS.map((column) => (
                      <TableCell
                        key={column.key}
                        className={cn(
                          'text-right font-secondary tabular-nums',
                          column.key === 'awaiting' && 'font-semibold',
                        )}
                      >
                        {group.bags ? formatNumber(group.bags[column.key]) : <Dash />}
                      </TableCell>
                    ))}
              </TableRow>
            )
          })}
        </TableBody>
        {groups.length > 0 && (
          <TableFooter>
            <TableRow>
              <TableCell className="px-4 font-semibold">Total</TableCell>
              {acresView
                ? SUMMARY_COLUMNS.flatMap((column) =>
                    ACRES_VIEW_COLUMNS.map((view, index) => {
                      const position = totals[view.key]
                      return (
                        <TableCell
                          key={`${column.key}.${view.key}`}
                          className={cn(
                            'text-right font-secondary font-semibold tabular-nums',
                            index === 0 && 'border-l',
                          )}
                        >
                          {position ? formatDecimal(position[column.key]) : '–'}
                        </TableCell>
                      )
                    }),
                  )
                : SUMMARY_COLUMNS.map((column) => (
                    <TableCell
                      key={column.key}
                      className="text-right font-secondary font-semibold tabular-nums"
                    >
                      {totals.bags ? formatNumber(totals.bags[column.key]) : '–'}
                    </TableCell>
                  ))}
            </TableRow>
          </TableFooter>
        )}
      </Table>
    </div>
  )
}
