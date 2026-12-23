import { useState } from 'react'
import { Download, FileSignature, LandPlot, Package, Users } from 'lucide-react'
import { StatCard } from '@/components/shared/stat-card'
import { Button } from '@/components/ui/button'
import { downloadCsv, type CsvValue } from '@/lib/csv'
import { formatDecimal, formatNumber } from '@/lib/format'
import type { SeedContract } from '../api/types'
import { applyFilters, type SummaryFilters } from '../lib/filters'
import {
  groupContracts,
  summarise,
  type SummaryGroup,
  type SummarySort,
  type SummaryTotals,
} from '../lib/summary'
import { type SummaryColumn, summaryColumnsFor } from '../lib/summary-columns'
import { SUMMARY_DIMENSIONS, type SummaryDimension } from '../schemas'
import { ContractsSheet, type ContractsSelection } from './contracts-sheet'
import { SegmentedControl } from './segmented-control'
import { OptionSelect, SummaryFiltersBar } from './summary-filters-bar'
import { SummaryTable } from './summary-table'

const DIMENSION_LABELS: Record<SummaryDimension, string> = {
  farmer: 'Farmer',
  variety: 'Variety',
  station: 'Station',
}

const NO_SECOND_LEVEL = 'none'

const DEFAULT_SORT: SummarySort = { key: 'acres', direction: 'desc' }

function summaryCsv(
  columns: ReadonlyArray<SummaryColumn>,
  dimensions: SummaryDimension[],
  groups: SummaryGroup[],
  totals: SummaryTotals,
): CsvValue[][] {
  const numbers = (row: SummaryTotals) => columns.map(({ key }) => row[key])
  // Only farmers have a hint; it tells apart two farmers who share a name.
  const nameOf = (group: SummaryGroup) =>
    group.hint ? `${group.label} (${group.hint})` : group.label
  const isNested = dimensions.length > 1

  return [
    [
      ...dimensions.map((dimension) => DIMENSION_LABELS[dimension]),
      ...columns.map(({ label }) => label),
    ],
    ...groups.flatMap((group) => [
      [nameOf(group), ...(isNested ? ['Subtotal'] : []), ...numbers(group.totals)],
      ...group.children.map((child) => [nameOf(group), nameOf(child), ...numbers(child.totals)]),
    ]),
    ['Total', ...(isNested ? [''] : []), ...numbers(totals)],
  ]
}

type OverviewTabProps = {
  season: string
  contracts: SeedContract[]
  filters: SummaryFilters
  onFiltersChange: (filters: SummaryFilters) => void
  groupBy: SummaryDimension
  thenBy: SummaryDimension | undefined
  onGroupingChange: (groupBy: SummaryDimension, thenBy: SummaryDimension | undefined) => void
}

export function OverviewTab({
  season,
  contracts,
  filters,
  onFiltersChange,
  groupBy,
  thenBy,
  onGroupingChange,
}: OverviewTabProps) {
  const [chosenSort, setSort] = useState<SummarySort>(DEFAULT_SORT)
  const [selection, setSelection] = useState<ContractsSelection | null>(null)

  const filtered = applyFilters(contracts, filters)
  const totals = summarise(filtered)
  const acreContracts = filtered.filter((contract) => contract.unit === 'ACRES').length
  const columns = summaryColumnsFor(groupBy)
  // The sorted column can disappear when the grouping changes.
  const isSortShown =
    chosenSort.key === 'label' || columns.some(({ key }) => key === chosenSort.key)
  const sort = isSortShown ? chosenSort : DEFAULT_SORT
  const dimensions = thenBy ? [groupBy, thenBy] : [groupBy]
  const groups = groupContracts(filtered, dimensions, sort)

  return (
    <div className="flex flex-col gap-4">
      <SummaryFiltersBar contracts={contracts} filters={filters} onChange={onFiltersChange} />

      {/* Acres and bags stay separate: farmers can receive several seed sizes, each with its own rate. */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Acres contracted"
          value={formatDecimal(totals.acres)}
          hint="From contracts in acres"
          icon={LandPlot}
        />
        <StatCard
          label="Bags contracted"
          value={formatNumber(totals.bags)}
          hint="From contracts in bags"
          icon={Package}
        />
        <StatCard
          label="Farmers"
          value={formatNumber(totals.farmers)}
          hint="Each farmer counted once"
          icon={Users}
        />
        <StatCard
          label="Contracts"
          value={formatNumber(totals.contracts)}
          hint={`${formatNumber(acreContracts)} in acres, ${formatNumber(totals.contracts - acreContracts)} in bags`}
          icon={FileSignature}
        />
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted-foreground">Summarise by</span>
            <SegmentedControl
              label="Summarise by"
              options={SUMMARY_DIMENSIONS.map((value) => ({
                value,
                label: DIMENSION_LABELS[value],
              }))}
              value={groupBy}
              onChange={(next) => onGroupingChange(next, next === thenBy ? undefined : thenBy)}
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Then by</span>
            <OptionSelect
              label="Then by"
              className="w-32"
              options={[
                { value: NO_SECOND_LEVEL, label: 'None' },
                ...SUMMARY_DIMENSIONS.filter((value) => value !== groupBy).map((value) => ({
                  value,
                  label: DIMENSION_LABELS[value],
                })),
              ]}
              value={thenBy ?? NO_SECOND_LEVEL}
              onChange={(value) =>
                onGroupingChange(
                  groupBy,
                  SUMMARY_DIMENSIONS.find((dimension) => dimension === value),
                )
              }
            />
          </div>
        </div>
        <Button
          variant="outline"
          className="w-fit"
          disabled={groups.length === 0}
          onClick={() =>
            downloadCsv(
              `seed-contracts-${season}-by-${dimensions.join('-')}.csv`,
              summaryCsv(columns, dimensions, groups, totals),
            )
          }
        >
          <Download data-icon="inline-start" />
          Export CSV
        </Button>
      </div>

      <SummaryTable
        key={dimensions.join('-')}
        columns={columns}
        groupLabel={dimensions.map((dimension) => DIMENSION_LABELS[dimension]).join(' / ')}
        groups={groups}
        totals={totals}
        sort={sort}
        onSortChange={setSort}
        allContracts={filtered}
        emptyMessage={
          contracts.length > 0
            ? 'No contracts match your filters.'
            : `No seed contracts for season ${season} yet.`
        }
        onOpenContracts={(title, rows) => setSelection({ title, contracts: rows })}
      />
      <ContractsSheet selection={selection} onClose={() => setSelection(null)} />
    </div>
  )
}
