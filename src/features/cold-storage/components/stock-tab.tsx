import { createColumnHelper } from '@tanstack/react-table'
import { PackageMinus } from 'lucide-react'
import { ExportReportButton } from '@/components/shared/export-report-button'
import { Button } from '@/components/ui/button'
import { RecordActions } from '@/features/activity-log/components/record-actions'
import { facilityStockColumnPreferences } from '@/features/farmers/components/farmer-table/column-preferences'
import { FarmerDataTable } from '@/features/farmers/components/farmer-table/farmer-data-table'
import { FarmerTableToolbar } from '@/features/farmers/components/farmer-table/farmer-table-toolbar'
import { tableReportSnapshot } from '@/features/farmers/components/farmer-table/table-report'
import type { FarmerTableFeatures } from '@/features/farmers/components/farmer-table/table-features'
import { useFarmerTable } from '@/features/farmers/components/farmer-table/use-farmer-table'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { useRememberedState } from '@/stores/view-state-store'
import type { FacilityStock } from '../api/types'
import { stockLabel } from '../lib/summary'
import { stockColumns } from './cold-storage-columns'
import type { NikasiPreset } from './nikasi-form-sheet'

const STOCK_NOUN = { singular: 'stock line', plural: 'stock lines' }
const FACILITY_GROUP = { columnId: 'facility', label: 'facility' }

const helper = createColumnHelper<FarmerTableFeatures, FacilityStock>()

type StockTabProps = {
  season: Season
  /** Names this table's remembered settings. */
  viewKey: string
  stocks: FacilityStock[]
  onNewNikasi: (preset: NikasiPreset) => void
  onEdit: (stock: FacilityStock) => void
  onHistory: (stock: FacilityStock) => void
}

export function StockTab({
  season,
  viewKey,
  stocks,
  onNewNikasi,
  onEdit,
  onHistory,
}: StockTabProps) {
  const [search, setSearch] = useRememberedState(`${viewKey}:search`, '')
  const q = useDebouncedValue(search.trim())

  const columns = helper.columns([
    ...stockColumns,
    helper.display({
      id: 'actions',
      header: () => <span className="sr-only">Actions</span>,
      meta: { align: 'end' },
      enableHiding: false,
      enableGrouping: false,
      enableColumnFilter: false,
      enableGlobalFilter: false,
      cell: ({ row: { original: stock } }) => (
        <div className="flex items-center justify-end gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="font-sans"
            disabled={!season.isActive || stock.currentBags === 0}
            aria-label={`New nikasi from ${stock.facility.name}, ${stockLabel(stock)}`}
            onClick={() => onNewNikasi({ facilityId: stock.facility.id, facilityStockId: stock.id })}
          >
            <PackageMinus data-icon="inline-start" />
            New nikasi
          </Button>
          <RecordActions
            name={`${stock.facility.name}, ${stockLabel(stock)}`}
            canEdit={season.isActive}
            onEdit={() => onEdit(stock)}
            onHistory={() => onHistory(stock)}
          />
        </div>
      ),
    }),
  ])

  const table = useFarmerTable({
    data: stocks,
    columns,
    getRowId: (stock) => stock.id,
    search: q,
    preferences: facilityStockColumnPreferences,
    viewKey,
  })

  return (
    <div className="flex flex-col gap-4">
      <FarmerTableToolbar
        table={table}
        preferences={facilityStockColumnPreferences}
        search={search}
        onSearchChange={(value) => {
          setSearch(value)
          table.setPageIndex(0)
        }}
        searchLabel="Search cold storage stock"
        isLoading={false}
        noun={STOCK_NOUN}
        quickGroup={FACILITY_GROUP}
      >
        <ExportReportButton
          disabled={table.getFilteredRowModel().rows.length === 0}
          snapshot={() =>
            tableReportSnapshot(table, {
              title: 'Cold storage stock',
              season: season.name,
              fileName: `cold-storage-stock-${season.name}`,
            })
          }
        />
      </FarmerTableToolbar>
      <FarmerDataTable
        table={table}
        emptyMessage={
          stocks.length > 0
            ? 'No stock lines match your filters.'
            : `No stock in season ${season.name} yet. Use "Add stock" to record it.`
        }
      />
    </div>
  )
}
