import { createColumnHelper } from '@tanstack/react-table'
import { ExportReportButton } from '@/components/shared/export-report-button'
import { SegmentedControl } from '@/components/shared/segmented-control'
import { RecordActions } from '@/features/activity-log/components/record-actions'
import {
  acreContractColumnPreferences,
  bagContractColumnPreferences,
} from '@/features/farmers/components/farmer-table/column-preferences'
import { FarmerDataTable } from '@/features/farmers/components/farmer-table/farmer-data-table'
import { FarmerTableToolbar } from '@/features/farmers/components/farmer-table/farmer-table-toolbar'
import { tableReportSnapshot } from '@/features/farmers/components/farmer-table/table-report'
import type { FarmerTableFeatures } from '@/features/farmers/components/farmer-table/table-features'
import { useFarmerTable } from '@/features/farmers/components/farmer-table/use-farmer-table'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { formatNumber } from '@/lib/format'
import { useRememberedState } from '@/stores/view-state-store'
import type { SeedContract } from '../api/types'
import type { ContractUnitParam } from '../schemas'
import { acreContractColumns, bagContractColumns } from './contract-columns'

const CONTRACT_NOUN = { singular: 'contract', plural: 'contracts' }

const helper = createColumnHelper<FarmerTableFeatures, SeedContract>()

type ContractActions = {
  onEdit: (contract: SeedContract) => void
  onHistory: (contract: SeedContract) => void
}

type EntriesTabProps = ContractActions & {
  season: Season
  /** Prefix for the remembered settings of both tables. */
  viewKey: string
  contracts: SeedContract[]
  unit: ContractUnitParam
  onUnitChange: (unit: ContractUnitParam) => void
}

export function EntriesTab({
  season,
  viewKey,
  contracts,
  unit,
  onUnitChange,
  ...actions
}: EntriesTabProps) {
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
      {/* Each unit has its own columns and saved layout, so its settings are kept apart. */}
      <ContractsTable
        key={unit}
        season={season}
        viewKey={`${viewKey}:${unit}`}
        unit={unit}
        contracts={unit === 'acres' ? acres : bags}
        {...actions}
      />
    </div>
  )
}

function ContractsTable({
  season,
  viewKey,
  unit,
  contracts,
  onEdit,
  onHistory,
}: ContractActions & {
  season: Season
  viewKey: string
  unit: ContractUnitParam
  contracts: SeedContract[]
}) {
  const [search, setSearch] = useRememberedState(`${viewKey}:search`, '')
  const q = useDebouncedValue(search.trim())
  const preferences =
    unit === 'acres' ? acreContractColumnPreferences : bagContractColumnPreferences

  const columns = helper.columns([
    ...(unit === 'acres' ? acreContractColumns : bagContractColumns),
    helper.display({
      id: 'actions',
      header: () => <span className="sr-only">Actions</span>,
      meta: { align: 'end' },
      enableHiding: false,
      enableGrouping: false,
      enableColumnFilter: false,
      enableGlobalFilter: false,
      cell: ({ row: { original: contract } }) => (
        <RecordActions
          name={`${contract.farmer.name}, ${contract.variety.name}`}
          canEdit={season.isActive}
          onEdit={() => onEdit(contract)}
          onHistory={() => onHistory(contract)}
        />
      ),
    }),
  ])

  const table = useFarmerTable({
    data: contracts,
    columns,
    getRowId: (contract) => contract.id,
    search: q,
    preferences,
    viewKey,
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
        <ExportReportButton
          disabled={table.getFilteredRowModel().rows.length === 0}
          snapshot={() =>
            tableReportSnapshot(table, {
              title: `Seed contracts · ${unit}`,
              season: season.name,
              fileName: `seed-contracts-${season.name}-${unit}`,
            })
          }
        />
      </FarmerTableToolbar>
      <FarmerDataTable
        table={table}
        emptyMessage={
          contracts.length > 0
            ? 'No contracts match your filters.'
            : `No contracts in ${unit} for season ${season.name} yet.`
        }
      />
    </>
  )
}
