import { createColumnHelper } from '@tanstack/react-table'
import { ExportReportButton } from '@/components/shared/export-report-button'
import { irrigationColumnPreferences } from '@/features/farmers/components/farmer-table/column-preferences'
import { FarmerDataTable } from '@/features/farmers/components/farmer-table/farmer-data-table'
import { FarmerTableToolbar } from '@/features/farmers/components/farmer-table/farmer-table-toolbar'
import { tableReportSnapshot } from '@/features/farmers/components/farmer-table/table-report'
import type { FarmerTableFeatures } from '@/features/farmers/components/farmer-table/table-features'
import { useFarmerTable } from '@/features/farmers/components/farmer-table/use-farmer-table'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { useRememberedState } from '@/stores/view-state-store'
import type { FieldIrrigation } from '../api/types'
import { irrigationColumns } from './irrigation-columns'
import { IrrigationRowActions } from './irrigation-row-actions'

const IRRIGATION_NOUN = { singular: 'irrigation', plural: 'irrigations' }
const FARMER_GROUP = { columnId: 'farmer', label: 'farmer' }

const helper = createColumnHelper<FarmerTableFeatures, FieldIrrigation>()

type IrrigationsTableProps = {
  season: Season
  viewKey: string
  irrigations: FieldIrrigation[]
  onView: (irrigation: FieldIrrigation) => void
  onEdit: (irrigation: FieldIrrigation) => void
  onDelete: (irrigation: FieldIrrigation) => void
}

export function IrrigationsTable({
  season,
  viewKey,
  irrigations,
  onView,
  onEdit,
  onDelete,
}: IrrigationsTableProps) {
  const [search, setSearch] = useRememberedState(`${viewKey}:search`, '')
  const q = useDebouncedValue(search.trim())

  const columns = helper.columns([
    ...irrigationColumns({ onOpen: onView }),
    helper.display({
      id: 'actions',
      header: () => <span className="sr-only">Actions</span>,
      meta: { align: 'end' },
      enableHiding: false,
      enableGrouping: false,
      enableColumnFilter: false,
      enableGlobalFilter: false,
      cell: ({ row: { original: irrigation } }) => (
        <IrrigationRowActions
          irrigation={irrigation}
          canEdit={season.isActive}
          onView={() => onView(irrigation)}
          onEdit={() => onEdit(irrigation)}
          onDelete={() => onDelete(irrigation)}
        />
      ),
    }),
  ])

  const table = useFarmerTable({
    data: irrigations,
    columns,
    getRowId: (irrigation) => irrigation.id,
    search: q,
    preferences: irrigationColumnPreferences,
    viewKey,
  })

  return (
    <div className="flex flex-col gap-4">
      <FarmerTableToolbar
        table={table}
        preferences={irrigationColumnPreferences}
        search={search}
        onSearchChange={(value) => {
          setSearch(value)
          table.setPageIndex(0)
        }}
        searchLabel="Search irrigations"
        isLoading={false}
        noun={IRRIGATION_NOUN}
        quickGroup={FARMER_GROUP}
      >
        <ExportReportButton
          disabled={table.getFilteredRowModel().rows.length === 0}
          snapshot={() =>
            tableReportSnapshot(table, {
              title: 'Irrigations',
              season: season.name,
              fileName: `irrigations-${season.name}`,
            })
          }
        />
      </FarmerTableToolbar>
      <FarmerDataTable
        table={table}
        emptyMessage={
          irrigations.length > 0
            ? 'No irrigations match your filters.'
            : `No irrigations in season ${season.name} yet. Use "Add irrigation" to record one.`
        }
      />
    </div>
  )
}
