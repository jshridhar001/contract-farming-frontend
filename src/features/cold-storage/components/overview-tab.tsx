import { useState } from 'react'
import { Warehouse } from 'lucide-react'
import { SegmentedControl } from '@/components/shared/segmented-control'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { OptionSelect } from '@/features/seed-contracts/components/summary-filters-bar'
import { ALL, optionsOf } from '@/features/seed-contracts/lib/filters'
import { formatNumber } from '@/lib/format'
import { useRememberedState } from '@/stores/view-state-store'
import type { FacilityStock, NikasiGatePass } from '../api/types'
import {
  EMPTY_STOCK_FILTERS,
  filterStocks,
  groupStocks,
  hasStockFilters,
  percentOf,
  STOCK_MEASURES,
  totalsOf,
  type StockFilters,
  type StockMeasure,
  type StockTotals,
} from '../lib/summary'
import { FacilityCard } from './facility-card'
import { FacilitySheet } from './facility-sheet'
import type { NikasiPreset } from './nikasi-form-sheet'
import { StockMatrix } from './stock-matrix'

const MATRIX_DESCRIPTIONS: Record<StockMeasure, string> = {
  current: 'What is in store now, across the facilities above.',
  initial: 'What was first loaded, across the facilities above.',
  removed: 'What has been taken out, across the facilities above.',
}

type OverviewTabProps = {
  season: Season
  /** Prefix for the remembered filters. */
  viewKey: string
  stocks: FacilityStock[]
  passes: NikasiGatePass[]
  onNewNikasi: (preset: NikasiPreset) => void
}

export function OverviewTab({ season, viewKey, stocks, passes, onNewNikasi }: OverviewTabProps) {
  const [filters, setFilters] = useRememberedState(`${viewKey}:filters`, EMPTY_STOCK_FILTERS)
  const [measure, setMeasure] = useRememberedState<StockMeasure>(`${viewKey}:measure`, 'current')
  const [facilityId, setFacilityId] = useState<string | null>(null)

  if (stocks.length === 0) {
    return (
      <EmptyPanel
        title={`No stock in season ${season.name} yet`}
        description="Use Add stock to record the bags loaded into each cold storage."
      />
    )
  }

  const filtered = filterStocks(stocks, filters)
  const facilities = groupStocks(filtered, 'facility')

  return (
    <div className="flex flex-col gap-6">
      <StockFiltersBar
        stocks={stocks}
        filters={filters}
        onChange={setFilters}
        measure={measure}
        onMeasureChange={setMeasure}
      />

      {filtered.length === 0 ? (
        <EmptyPanel
          title="No stock matches these filters"
          description="Clear a filter to see more."
        />
      ) : (
        <>
          <SummaryCard totals={totalsOf(filtered)} facilityCount={facilities.length} />

          <section className="flex flex-col gap-3">
            <h2 className="font-heading text-base font-medium">Facilities</h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {facilities.map((group) => (
                <FacilityCard
                  key={group.record.id}
                  group={group}
                  measure={measure}
                  onOpen={() => setFacilityId(group.record.id)}
                />
              ))}
            </div>
          </section>

          <section className="flex min-w-0 flex-col gap-3">
            <div className="flex flex-col gap-1">
              <h2 className="font-heading text-base font-medium">Bags by variety and seed size</h2>
              <p className="text-sm text-muted-foreground">
                {MATRIX_DESCRIPTIONS[measure]}
              </p>
            </div>
            <StockMatrix stocks={filtered} measure={measure} />
          </section>
        </>
      )}

      <FacilitySheet
        facilityId={facilityId}
        season={season}
        stocks={stocks}
        passes={passes}
        onClose={() => setFacilityId(null)}
        onNewNikasi={(preset) => {
          setFacilityId(null)
          onNewNikasi(preset)
        }}
      />
    </div>
  )
}

function EmptyPanel({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl px-6 py-16 text-center ring-1 ring-foreground/10">
      <Warehouse className="size-8 text-muted-foreground" aria-hidden />
      <div className="flex flex-col gap-1">
        <h2 className="font-heading text-lg font-semibold">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  )
}

function StockFiltersBar({
  stocks,
  filters,
  onChange,
  measure,
  onMeasureChange,
}: {
  /** Every stock line of the season; the pickers only offer values that occur. */
  stocks: FacilityStock[]
  filters: StockFilters
  onChange: (filters: StockFilters) => void
  measure: StockMeasure
  onMeasureChange: (measure: StockMeasure) => void
}) {
  const set = (patch: Partial<StockFilters>) => onChange({ ...filters, ...patch })

  return (
    <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
      <OptionSelect
        label="Filter by variety"
        className="w-full sm:w-40"
        options={[
          { value: ALL, label: 'All varieties' },
          ...optionsOf(stocks.map(({ variety }) => variety)),
        ]}
        value={filters.varietyId}
        onChange={(varietyId) => set({ varietyId })}
      />
      <OptionSelect
        label="Filter by seed size"
        className="w-full sm:w-40"
        options={[
          { value: ALL, label: 'All seed sizes' },
          ...optionsOf(stocks.map(({ seedSize }) => seedSize)),
        ]}
        value={filters.seedSizeId}
        onChange={(seedSizeId) => set({ seedSizeId })}
      />
      <OptionSelect
        label="Filter by generation"
        className="w-full sm:w-40"
        options={[
          { value: ALL, label: 'All generations' },
          ...optionsOf(stocks.map(({ generation }) => generation)),
        ]}
        value={filters.generationId}
        onChange={(generationId) => set({ generationId })}
      />
      <div className="col-span-2">
        <SegmentedControl
          label="Bags to show"
          options={STOCK_MEASURES}
          value={measure}
          onChange={onMeasureChange}
        />
      </div>
      {hasStockFilters(filters) && (
        <Button variant="ghost" onClick={() => onChange(EMPTY_STOCK_FILTERS)}>
          Clear filters
        </Button>
      )}
    </div>
  )
}

function SummaryCard({ totals, facilityCount }: { totals: StockTotals; facilityCount: number }) {
  const removedPercent = percentOf(totals.removed, totals.initial)

  return (
    <Card>
      <CardContent className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:items-center">
        <div className="flex flex-col gap-1">
          <span className="text-sm text-muted-foreground">Bags in store</span>
          <span className="font-secondary text-4xl font-semibold tracking-tight text-primary tabular-nums dark:text-foreground">
            {formatNumber(totals.current)}
          </span>
          <span className="text-xs text-muted-foreground">
            Across {formatNumber(facilityCount)} {facilityCount === 1 ? 'facility' : 'facilities'}
          </span>
        </div>
        <div className="flex flex-col gap-4">
          <dl className="grid grid-cols-3 gap-3">
            {[
              { label: 'Initial', value: formatNumber(totals.initial) },
              { label: 'Outgoing', value: formatNumber(totals.removed) },
              { label: 'Share taken out', value: `${removedPercent}%` },
            ].map(({ label, value }) => (
              <div key={label} className="flex min-w-0 flex-col gap-1">
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="font-secondary text-xl font-semibold tracking-tight tabular-nums">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          <Progress value={removedPercent} aria-label="Share of initial bags taken out" />
        </div>
      </CardContent>
    </Card>
  )
}
