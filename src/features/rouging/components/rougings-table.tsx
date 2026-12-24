import { createColumnHelper } from '@tanstack/react-table'
import { ExportReportButton } from '@/components/shared/export-report-button'
import { rougingColumnPreferences } from '@/features/farmers/components/farmer-table/column-preferences'
import { FarmerDataTable } from '@/features/farmers/components/farmer-table/farmer-data-table'
import { FarmerTableToolbar } from '@/features/farmers/components/farmer-table/farmer-table-toolbar'
import { tableReportSnapshot } from '@/features/farmers/components/farmer-table/table-report'
import type { FarmerTableFeatures } from '@/features/farmers/components/farmer-table/table-features'
import { useFarmerTable } from '@/features/farmers/components/farmer-table/use-farmer-table'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { useRememberedState } from '@/stores/view-state-store'
import type { FieldRouging } from '../api/types'
import { rougingColumns } from './rouging-columns'
import { RougingRowActions } from './rouging-row-actions'

const ROUGING_NOUN = { singular: 'rouging', plural: 'rougings' }
const FARMER_GROUP = { columnId: 'farmer', label: 'farmer' }

const helper = createColumnHelper<FarmerTableFeatures, FieldRouging>()

type RougingsTableProps = {
  season: Season
  viewKey: string
  rougings: FieldRouging[]
  onView: (rouging: FieldRouging) => void
  onEdit: (rouging: FieldRouging) => void
  onDelete: (rouging: FieldRouging) => void
}

export function RougingsTable({
  season,
  viewKey,
  rougings,
  onView,
  onEdit,
  onDelete,
}: RougingsTableProps) {
  const [search, setSearch] = useRememberedState(`${viewKey}:search`, '')
  const q = useDebouncedValue(search.trim())

  const columns = helper.columns([
    ...rougingColumns({ onOpen: onView }),
    helper.display({
      id: 'actions',
      header: () => <span className="sr-only">Actions</span>,
      meta: { align: 'end' },
      enableHiding: false,
      enableGrouping: false,
      enableColumnFilter: false,
      enableGlobalFilter: false,
      cell: ({ row: { original: rouging } }) => (
        <RougingRowActions
          rouging={rouging}
          canEdit={season.isActive}
          onView={() => onView(rouging)}
          onEdit={() => onEdit(rouging)}
          onDelete={() => onDelete(rouging)}
        />
      ),
    }),
  ])

  const table = useFarmerTable({
    data: rougings,
    columns,
    getRowId: (rouging) => rouging.id,
    search: q,
    preferences: rougingColumnPreferences,
    viewKey,
  })

  return (
    <div className="flex flex-col gap-4">
      <FarmerTableToolbar
        table={table}
        preferences={rougingColumnPreferences}
        search={search}
        onSearchChange={(value) => {
          setSearch(value)
          table.setPageIndex(0)
        }}
        searchLabel="Search rougings"
        isLoading={false}
        noun={ROUGING_NOUN}
        quickGroup={FARMER_GROUP}
      >
        <ExportReportButton
          disabled={table.getFilteredRowModel().rows.length === 0}
          snapshot={() =>
            tableReportSnapshot(table, {
              title: 'Rougings',
              season: season.name,
              fileName: `rougings-${season.name}`,
            })
          }
        />
      </FarmerTableToolbar>
      <FarmerDataTable
        table={table}
        emptyMessage={
          rougings.length > 0
            ? 'No rougings match your filters.'
            : `No rougings in season ${season.name} yet. Use "Add rouging" to record one.`
        }
      />
    </div>
  )
}
