import { ExportReportButton } from '@/components/shared/export-report-button'
import { dispatchLineColumnPreferences } from '@/features/farmers/components/farmer-table/column-preferences'
import { FarmerDataTable } from '@/features/farmers/components/farmer-table/farmer-data-table'
import { FarmerTableToolbar } from '@/features/farmers/components/farmer-table/farmer-table-toolbar'
import { tableReportSnapshot } from '@/features/farmers/components/farmer-table/table-report'
import { useFarmerTable } from '@/features/farmers/components/farmer-table/use-farmer-table'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { useRememberedState } from '@/stores/view-state-store'
import type { DispatchLineRow } from '../lib/summary'
import { lineColumns } from './dispatch-columns'

const LINE_NOUN = { singular: 'lot', plural: 'lots' }
const FARMER_GROUP = { columnId: 'farmer', label: 'farmer' }

type LinesTabProps = {
  season: string
  /** Names this table's remembered settings. */
  viewKey: string
  lines: DispatchLineRow[]
}

export function LinesTab({ season, viewKey, lines }: LinesTabProps) {
  const [search, setSearch] = useRememberedState(`${viewKey}:search`, '')
  const q = useDebouncedValue(search.trim())

  const table = useFarmerTable({
    data: lines,
    columns: lineColumns,
    getRowId: (line) => line.id,
    search: q,
    preferences: dispatchLineColumnPreferences,
    viewKey,
  })

  return (
    <div className="flex flex-col gap-4">
      <FarmerTableToolbar
        table={table}
        preferences={dispatchLineColumnPreferences}
        search={search}
        onSearchChange={(value) => {
          setSearch(value)
          table.setPageIndex(0)
        }}
        searchLabel="Search dispatch lots"
        isLoading={false}
        noun={LINE_NOUN}
        quickGroup={FARMER_GROUP}
      >
        <ExportReportButton
          disabled={table.getFilteredRowModel().rows.length === 0}
          snapshot={() =>
            tableReportSnapshot(table, {
              title: 'Dispatch lots',
              season,
              fileName: `dispatch-lots-${season}`,
            })
          }
        />
      </FarmerTableToolbar>
      <FarmerDataTable
        table={table}
        emptyMessage={
          lines.length > 0
            ? 'No dispatch lots match your filters.'
            : `No seed has been dispatched in season ${season} yet.`
        }
      />
      {lines.length > 0 && (
        <p className="text-xs text-muted-foreground">
          Totals leave out cancelled trucks. Acres covered applies to acre requisitions only.
        </p>
      )}
    </div>
  )
}
