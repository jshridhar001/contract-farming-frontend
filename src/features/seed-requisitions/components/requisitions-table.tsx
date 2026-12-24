import { createColumnHelper } from '@tanstack/react-table'
import { ExportReportButton } from '@/components/shared/export-report-button'
import { RecordActions } from '@/features/activity-log/components/record-actions'
import {
  acreRequisitionColumnPreferences,
  bagRequisitionColumnPreferences,
} from '@/features/farmers/components/farmer-table/column-preferences'
import { FarmerDataTable } from '@/features/farmers/components/farmer-table/farmer-data-table'
import { FarmerTableToolbar } from '@/features/farmers/components/farmer-table/farmer-table-toolbar'
import { tableReportSnapshot } from '@/features/farmers/components/farmer-table/table-report'
import type { FarmerTableFeatures } from '@/features/farmers/components/farmer-table/table-features'
import { useFarmerTable } from '@/features/farmers/components/farmer-table/use-farmer-table'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { useRememberedState } from '@/stores/view-state-store'
import type { SeedRequisition } from '../api/types'
import type { RequisitionUnitParam } from '../schemas'
import { acreRequisitionColumns, bagRequisitionColumns } from './requisition-columns'

const REQUISITION_NOUN = { singular: 'requisition', plural: 'requisitions' }

const helper = createColumnHelper<FarmerTableFeatures, SeedRequisition>()

export type RequisitionActions = {
  onEdit: (requisition: SeedRequisition) => void
  onHistory: (requisition: SeedRequisition) => void
}

type RequisitionsTableProps = RequisitionActions & {
  season: Season
  /** Names this table's remembered settings. Remount the table when it changes. */
  viewKey: string
  unit: RequisitionUnitParam
  /** Only the requisitions recorded in `unit`. */
  requisitions: SeedRequisition[]
}

export function RequisitionsTable({
  season,
  viewKey,
  unit,
  requisitions,
  onEdit,
  onHistory,
}: RequisitionsTableProps) {
  const [search, setSearch] = useRememberedState(`${viewKey}:search`, '')
  const q = useDebouncedValue(search.trim())
  const preferences =
    unit === 'acres' ? acreRequisitionColumnPreferences : bagRequisitionColumnPreferences

  const columns = helper.columns([
    ...(unit === 'acres' ? acreRequisitionColumns : bagRequisitionColumns),
    helper.display({
      id: 'actions',
      header: () => <span className="sr-only">Actions</span>,
      meta: { align: 'end' },
      enableHiding: false,
      enableGrouping: false,
      enableColumnFilter: false,
      enableGlobalFilter: false,
      cell: ({ row: { original: requisition } }) => (
        <RecordActions
          name={`${requisition.farmer.name}, ${requisition.variety.name}`}
          canEdit={season.isActive && requisition.status !== 'REJECTED'}
          onEdit={() => onEdit(requisition)}
          onHistory={() => onHistory(requisition)}
        />
      ),
    }),
  ])

  const table = useFarmerTable({
    data: requisitions,
    columns,
    getRowId: (requisition) => requisition.id,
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
        searchLabel={`Search requisitions in ${unit}`}
        isLoading={false}
        noun={REQUISITION_NOUN}
      >
        <ExportReportButton
          disabled={table.getFilteredRowModel().rows.length === 0}
          snapshot={() =>
            tableReportSnapshot(table, {
              title: `Seed requisitions · ${unit}`,
              season: season.name,
              fileName: `seed-requisitions-${season.name}-${unit}`,
            })
          }
        />
      </FarmerTableToolbar>
      <FarmerDataTable
        table={table}
        emptyMessage={
          requisitions.length > 0
            ? 'No requisitions match your filters.'
            : `No requisitions in ${unit} for season ${season.name} yet.`
        }
      />
    </>
  )
}
