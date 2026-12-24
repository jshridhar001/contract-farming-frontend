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
import { seedDispatchesQueryOptions } from '@/features/dispatch/api/dispatch.queries'
import type { SeedDispatch } from '@/features/dispatch/api/types'
import { localDayKey } from '@/features/farmers/components/farmer-table/labels'
import { seasonsQueryOptions, type Season } from '@/features/seasons/api/seasons.queries'
import { formatDecimal, formatNumber } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useRememberedState } from '@/stores/view-state-store'
import { useSelectedSeason } from '@/stores/session-store'
import {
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

function formatUnit(unit: SummaryUnit, value: number) {
  return unit === 'acres' ? formatDecimal(value) : formatNumber(value)
}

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
  const { data, error, isFetching, refetch } = useQuery(seedDispatchesQueryOptions(season))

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
    acres: shown.reduce<UnitPosition | null>((total, group) => {
      if (!group.acres) return total
      if (!total) return { ...group.acres }
      return {
        contracted: total.contracted + group.acres.contracted,
        requested: total.requested + group.acres.requested,
        dispatched: total.dispatched + group.acres.dispatched,
        transferIn: total.transferIn + group.acres.transferIn,
        transferOut: total.transferOut + group.acres.transferOut,
        net: total.net + group.acres.net,
        awaiting: total.awaiting + group.acres.awaiting,
      }
    }, null),
    bags: shown.reduce<UnitPosition | null>((total, group) => {
      if (!group.bags) return total
      if (!total) return { ...group.bags }
      return {
        contracted: total.contracted + group.bags.contracted,
        requested: total.requested + group.bags.requested,
        dispatched: total.dispatched + group.bags.dispatched,
        transferIn: total.transferIn + group.bags.transferIn,
        transferOut: total.transferOut + group.bags.transferOut,
        net: total.net + group.bags.net,
        awaiting: total.awaiting + group.bags.awaiting,
      }
    }, null),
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
        totals={totals[unit]}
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
  totals: UnitPosition | null
  onOpenFarmer?: (farmer: FarmerSupply) => void
  farmers: FarmerSupply[]
}) {
  return (
    <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50 hover:bg-muted/50">
            <TableHead className="px-4">{DIMENSION_LABELS[groupBy]}</TableHead>
            {SUMMARY_COLUMNS.map((column) => (
              <TableHead key={column.key} className="text-right">
                {column.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {groups.length === 0 && (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={8} className="h-32 text-center text-muted-foreground">
                Nothing matches your search.
              </TableCell>
            </TableRow>
          )}
          {groups.map((group) => {
            const position = group[unit]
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
                {SUMMARY_COLUMNS.map((column) => (
                  <TableCell
                    key={column.key}
                    className={cn(
                      'text-right font-secondary tabular-nums',
                      column.key === 'awaiting' && 'font-semibold',
                    )}
                  >
                    {position ? (
                      formatUnit(unit, position[column.key])
                    ) : (
                      <span className="font-normal text-muted-foreground">–</span>
                    )}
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
              {SUMMARY_COLUMNS.map((column) => (
                <TableCell key={column.key} className="text-right font-secondary font-semibold tabular-nums">
                  {totals ? formatUnit(unit, totals[column.key]) : '–'}
                </TableCell>
              ))}
            </TableRow>
          </TableFooter>
        )}
      </Table>
    </div>
  )
}
