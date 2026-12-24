import { useState } from 'react'
import { createColumnHelper } from '@tanstack/react-table'
import { Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ExportReportButton } from '@/components/shared/export-report-button'
import { stockTransferLineColumnPreferences } from '@/features/farmers/components/farmer-table/column-preferences'
import { FarmerDataTable } from '@/features/farmers/components/farmer-table/farmer-data-table'
import { FarmerTableToolbar } from '@/features/farmers/components/farmer-table/farmer-table-toolbar'
import { tableReportSnapshot } from '@/features/farmers/components/farmer-table/table-report'
import type { FarmerTableFeatures } from '@/features/farmers/components/farmer-table/table-features'
import { useFarmerTable } from '@/features/farmers/components/farmer-table/use-farmer-table'
import type { StockTransfer } from '../api/types'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { formatDate } from '@/lib/format'
import { useRememberedState } from '@/stores/view-state-store'
import { toTransferLines, type TransferLineRow } from '../lib/summary'
import { transferLineColumns } from './transfer-columns'
import { TransferSheet } from './transfer-sheet'

const LOT_NOUN = { singular: 'lot', plural: 'lots' }
const FARMER_GROUP = { columnId: 'fromFarmer', label: 'farmer' }

const helper = createColumnHelper<FarmerTableFeatures, TransferLineRow>()

type EntriesTabProps = {
  season: string
  viewKey: string
  transfers: StockTransfer[]
}

export function EntriesTab({ season, viewKey, transfers }: EntriesTabProps) {
  const lines = toTransferLines(transfers)
  const [search, setSearch] = useRememberedState(`${viewKey}:lots:search`, '')
  const q = useDebouncedValue(search.trim())
  const [viewedId, setViewedId] = useState<string | null>(null)
  const viewed = transfers.find((transfer) => transfer.id === viewedId) ?? null

  const columns = helper.columns([
    ...transferLineColumns,
    helper.display({
      id: 'actions',
      header: () => <span className="sr-only">Actions</span>,
      meta: { align: 'end' },
      enableHiding: false,
      enableGrouping: false,
      enableColumnFilter: false,
      enableGlobalFilter: false,
      cell: ({ row: { original: line } }) => (
        <Button
          variant="ghost"
          size="icon-sm"
          title="View"
          aria-label={`View transfer ${line.transfer.truckNumber}, ${formatDate(line.transfer.transferDate)}`}
          onClick={() => setViewedId(line.transfer.id)}
        >
          <Eye />
        </Button>
      ),
    }),
  ])

  const table = useFarmerTable({
    data: lines,
    columns,
    getRowId: (line) => line.id,
    search: q,
    preferences: stockTransferLineColumnPreferences,
    viewKey: `${viewKey}:lots`,
  })

  return (
    <div className="flex flex-col gap-4">
      <FarmerTableToolbar
        table={table}
        preferences={stockTransferLineColumnPreferences}
        search={search}
        onSearchChange={(value) => {
          setSearch(value)
          table.setPageIndex(0)
        }}
        searchLabel="Search transfer lots"
        isLoading={false}
        noun={LOT_NOUN}
        quickGroup={FARMER_GROUP}
      >
        <ExportReportButton
          disabled={table.getFilteredRowModel().rows.length === 0}
          snapshot={() =>
            tableReportSnapshot(table, {
              title: 'Transfer lots',
              season,
              fileName: `stock-transfer-lots-${season}`,
            })
          }
        />
      </FarmerTableToolbar>
      <FarmerDataTable
        table={table}
        emptyMessage={
          lines.length > 0
            ? 'No transfer lots match your search.'
            : `No seed has been transferred in season ${season} yet.`
        }
      />
      {lines.length > 0 && (
        <p className="text-xs text-muted-foreground">
          A recorded transfer updates stock immediately. Cancelled transfers stay on the list and leave the totals.
        </p>
      )}
      <TransferSheet transfer={viewed} onClose={() => setViewedId(null)} />
    </div>
  )
}
