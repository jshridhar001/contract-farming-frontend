import { useState } from 'react'
import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  acreContractColumnPreferences,
  bagContractColumnPreferences,
} from '@/features/farmers/components/farmer-table/column-preferences'
import { FarmerDataTable } from '@/features/farmers/components/farmer-table/farmer-data-table'
import { FarmerTableToolbar } from '@/features/farmers/components/farmer-table/farmer-table-toolbar'
import {
  type FarmerTable,
  useFarmerTable,
} from '@/features/farmers/components/farmer-table/use-farmer-table'
import { getColumnLabel } from '@/features/farmers/components/farmer-table/view-filters/helpers'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { downloadCsv, type CsvValue } from '@/lib/csv'
import { formatNumber } from '@/lib/format'
import type { SeedContract } from '../api/types'
import type { ContractUnitParam } from '../schemas'
import { acreContractColumns, bagContractColumns } from './contract-columns'
import { SegmentedControl } from './segmented-control'

const CONTRACT_NOUN = { singular: 'contract', plural: 'contracts' }

type ContractRow = ReturnType<FarmerTable<SeedContract>['getRowModel']>['rows'][number]

/** Contracts in the order shown; group rows are replaced by the contracts inside them. */
const contractRows = (rows: ReadonlyArray<ContractRow>): ContractRow[] =>
  rows.flatMap((row) => (row.getIsGrouped() ? contractRows(row.subRows) : [row]))

const toCsvValue = (value: unknown): CsvValue =>
  typeof value === 'string' || typeof value === 'number' ? value : null

function entriesCsv(table: FarmerTable<SeedContract>): CsvValue[][] {
  const columns = table.getVisibleLeafColumns()
  return [
    columns.map(getColumnLabel),
    ...contractRows(table.getSortedRowModel().rows).map((row) =>
      columns.map((column) => toCsvValue(row.getValue(column.id))),
    ),
  ]
}

type EntriesTabProps = {
  season: string
  contracts: SeedContract[]
  unit: ContractUnitParam
  onUnitChange: (unit: ContractUnitParam) => void
}

export function EntriesTab({ season, contracts, unit, onUnitChange }: EntriesTabProps) {
  const acres = contracts.filter((contract) => contract.unit === 'ACRES')
  const bags = contracts.filter((contract) => contract.unit === 'BAGS')

  const option = (value: ContractUnitParam, label: string, count: number) => ({
    value,
    label: (
      <>
        {label}
        <span className="font-secondary text-xs tabular-nums">{formatNumber(count)}</span>
      </>
    ),
  })

  return (
    <div className="flex flex-col gap-4">
      <SegmentedControl
        label="Contracts recorded in"
        options={[option('acres', 'Acres', acres.length), option('bags', 'Bags', bags.length)]}
        value={unit}
        onChange={onUnitChange}
      />
      {/* Each unit has its own columns and saved layout, so the table starts afresh. */}
      <ContractsTable
        key={unit}
        season={season}
        unit={unit}
        contracts={unit === 'acres' ? acres : bags}
      />
    </div>
  )
}

function ContractsTable({
  season,
  unit,
  contracts,
}: {
  season: string
  unit: ContractUnitParam
  contracts: SeedContract[]
}) {
  const [search, setSearch] = useState('')
  const q = useDebouncedValue(search.trim())
  const preferences =
    unit === 'acres' ? acreContractColumnPreferences : bagContractColumnPreferences

  const table = useFarmerTable({
    data: contracts,
    columns: unit === 'acres' ? acreContractColumns : bagContractColumns,
    getRowId: (contract) => contract.id,
    search: q,
    preferences,
  })

  return (
    <>
      <FarmerTableToolbar
        table={table}
        preferences={preferences}
        search={search}
        onSearchChange={(value) => {
          setSearch(value)
          table.setPageIndex(0)
        }}
        searchLabel={`Search contracts in ${unit}`}
        isLoading={false}
        noun={CONTRACT_NOUN}
      >
        <Button
          variant="outline"
          className="w-fit"
          disabled={table.getFilteredRowModel().rows.length === 0}
          onClick={() => downloadCsv(`seed-contracts-${season}-${unit}.csv`, entriesCsv(table))}
        >
          <Download data-icon="inline-start" />
          Export CSV
        </Button>
      </FarmerTableToolbar>
      <FarmerDataTable
        table={table}
        emptyMessage={
          contracts.length > 0
            ? 'No contracts match your filters.'
            : `No contracts in ${unit} for season ${season} yet.`
        }
      />
    </>
  )
}
