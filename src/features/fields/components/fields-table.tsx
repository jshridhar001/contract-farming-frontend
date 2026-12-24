import { createColumnHelper } from '@tanstack/react-table'
import { ExportReportButton } from '@/components/shared/export-report-button'
import { farmerFieldColumnPreferences } from '@/features/farmers/components/farmer-table/column-preferences'
import { FarmerDataTable } from '@/features/farmers/components/farmer-table/farmer-data-table'
import { FarmerTableToolbar } from '@/features/farmers/components/farmer-table/farmer-table-toolbar'
import { tableReportSnapshot } from '@/features/farmers/components/farmer-table/table-report'
import type { FarmerTableFeatures } from '@/features/farmers/components/farmer-table/table-features'
import { useFarmerTable } from '@/features/farmers/components/farmer-table/use-farmer-table'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { useRememberedState } from '@/stores/view-state-store'
import type { FarmerField } from '../api/types'
import { fieldColumns } from './field-columns'
import { FieldRowActions } from './field-row-actions'

const FIELD_NOUN = { singular: 'field', plural: 'fields' }
const FARMER_GROUP = { columnId: 'farmer', label: 'farmer' }

const helper = createColumnHelper<FarmerTableFeatures, FarmerField>()

type FieldsTableProps = {
  season: Season
  viewKey: string
  fields: FarmerField[]
  onView: (field: FarmerField) => void
  onEdit: (field: FarmerField) => void
}

export function FieldsTable({ season, viewKey, fields, onView, onEdit }: FieldsTableProps) {
  const [search, setSearch] = useRememberedState(`${viewKey}:search`, '')
  const q = useDebouncedValue(search.trim())

  const columns = helper.columns([
    ...fieldColumns({ onOpen: onView }),
    helper.display({
      id: 'actions',
      header: () => <span className="sr-only">Actions</span>,
      meta: { align: 'end' },
      enableHiding: false,
      enableGrouping: false,
      enableColumnFilter: false,
      enableGlobalFilter: false,
      cell: ({ row: { original: field } }) => (
        <FieldRowActions
          field={field}
          canEdit={season.isActive}
          onView={() => onView(field)}
          onEdit={() => onEdit(field)}
        />
      ),
    }),
  ])

  const table = useFarmerTable({
    data: fields,
    columns,
    getRowId: (field) => field.id,
    search: q,
    preferences: farmerFieldColumnPreferences,
    viewKey,
  })

  return (
    <div className="flex flex-col gap-4">
      <FarmerTableToolbar
        table={table}
        preferences={farmerFieldColumnPreferences}
        search={search}
        onSearchChange={(value) => {
          setSearch(value)
          table.setPageIndex(0)
        }}
        searchLabel="Search fields"
        isLoading={false}
        noun={FIELD_NOUN}
        quickGroup={FARMER_GROUP}
      >
        <ExportReportButton
          disabled={table.getFilteredRowModel().rows.length === 0}
          snapshot={() =>
            tableReportSnapshot(table, {
              title: 'Field list',
              season: season.name,
              fileName: `fields-${season.name}`,
            })
          }
        />
      </FarmerTableToolbar>
      <FarmerDataTable
        table={table}
        emptyMessage={
          fields.length > 0
            ? 'No fields match your filters.'
            : `No fields in season ${season.name} yet. Use "Add field" to register one.`
        }
      />
    </div>
  )
}
