import { createColumnHelper } from '@tanstack/react-table'
import { ExportReportButton } from '@/components/shared/export-report-button'
import { plantationColumnPreferences } from '@/features/farmers/components/farmer-table/column-preferences'
import { FarmerDataTable } from '@/features/farmers/components/farmer-table/farmer-data-table'
import { FarmerTableToolbar } from '@/features/farmers/components/farmer-table/farmer-table-toolbar'
import { tableReportSnapshot } from '@/features/farmers/components/farmer-table/table-report'
import type { FarmerTableFeatures } from '@/features/farmers/components/farmer-table/table-features'
import { useFarmerTable } from '@/features/farmers/components/farmer-table/use-farmer-table'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { useRememberedState } from '@/stores/view-state-store'
import type { FieldPlantation } from '../api/types'
import { plantationColumns } from './plantation-columns'
import { PlantationRowActions } from './plantation-row-actions'

const PLANTATION_NOUN = { singular: 'plantation', plural: 'plantations' }
const FARMER_GROUP = { columnId: 'farmer', label: 'farmer' }

const helper = createColumnHelper<FarmerTableFeatures, FieldPlantation>()

type PlantationsTableProps = {
  season: Season
  viewKey: string
  plantations: FieldPlantation[]
  onView: (plantation: FieldPlantation) => void
  onEdit: (plantation: FieldPlantation) => void
  onDelete: (plantation: FieldPlantation) => void
}

export function PlantationsTable({
  season,
  viewKey,
  plantations,
  onView,
  onEdit,
  onDelete,
}: PlantationsTableProps) {
  const [search, setSearch] = useRememberedState(`${viewKey}:search`, '')
  const q = useDebouncedValue(search.trim())

  const columns = helper.columns([
    ...plantationColumns({ onOpen: onView }),
    helper.display({
      id: 'actions',
      header: () => <span className="sr-only">Actions</span>,
      meta: { align: 'end' },
      enableHiding: false,
      enableGrouping: false,
      enableColumnFilter: false,
      enableGlobalFilter: false,
      cell: ({ row: { original: plantation } }) => (
        <PlantationRowActions
          plantation={plantation}
          canEdit={season.isActive}
          onView={() => onView(plantation)}
          onEdit={() => onEdit(plantation)}
          onDelete={() => onDelete(plantation)}
        />
      ),
    }),
  ])

  const table = useFarmerTable({
    data: plantations,
    columns,
    getRowId: (plantation) => plantation.id,
    search: q,
    preferences: plantationColumnPreferences,
    viewKey,
  })

  return (
    <div className="flex flex-col gap-4">
      <FarmerTableToolbar
        table={table}
        preferences={plantationColumnPreferences}
        search={search}
        onSearchChange={(value) => {
          setSearch(value)
          table.setPageIndex(0)
        }}
        searchLabel="Search plantations"
        isLoading={false}
        noun={PLANTATION_NOUN}
        quickGroup={FARMER_GROUP}
      >
        <ExportReportButton
          disabled={table.getFilteredRowModel().rows.length === 0}
          snapshot={() =>
            tableReportSnapshot(table, {
              title: 'Plantations',
              season: season.name,
              fileName: `plantations-${season.name}`,
            })
          }
        />
      </FarmerTableToolbar>
      <FarmerDataTable
        table={table}
        groupRowClassName="bg-secondary hover:bg-secondary"
        emptyMessage={
          plantations.length > 0
            ? 'No plantations match your filters.'
            : `No plantations in season ${season.name} yet. Use "Add plantation" to record one.`
        }
      />
    </div>
  )
}
