import { createColumnHelper } from '@tanstack/react-table'
import { Link } from '@tanstack/react-router'
import { CalendarDays } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { sprayingColumnPreferences } from '@/features/farmers/components/farmer-table/column-preferences'
import { FarmerDataTable } from '@/features/farmers/components/farmer-table/farmer-data-table'
import { FarmerTableToolbar } from '@/features/farmers/components/farmer-table/farmer-table-toolbar'
import type { FarmerTableFeatures } from '@/features/farmers/components/farmer-table/table-features'
import { useFarmerTable } from '@/features/farmers/components/farmer-table/use-farmer-table'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { useRememberedState } from '@/stores/view-state-store'
import type { SprayProgramme } from '../api/types'
import { sprayingColumns } from './spraying-columns'

const SPRAY_NOUN = { singular: 'spray programme', plural: 'spray programmes' }
const FARMER_GROUP = { columnId: 'farmer', label: 'farmer' }

const helper = createColumnHelper<FarmerTableFeatures, SprayProgramme>()

type SprayingTableProps = {
  season: Season
  viewKey: string
  programmes: SprayProgramme[]
}

export function SprayingTable({ season, viewKey, programmes }: SprayingTableProps) {
  const [search, setSearch] = useRememberedState(`${viewKey}:search`, '')
  const q = useDebouncedValue(search.trim())

  const columns = helper.columns([
    ...sprayingColumns(),
    helper.display({
      id: 'actions',
      header: () => <span className="sr-only">Actions</span>,
      meta: { align: 'end' },
      enableHiding: false,
      enableGrouping: false,
      enableColumnFilter: false,
      enableGlobalFilter: false,
      cell: ({ row: { original: programme } }) => (
        <Button
          variant="ghost"
          size="sm"
          render={
            <Link to="/admin/spraying/$plantationId" params={{ plantationId: programme.id }} />
          }
        >
          <CalendarDays />
          Schedule
        </Button>
      ),
    }),
  ])

  const table = useFarmerTable({
    data: programmes,
    columns,
    getRowId: (programme) => programme.id,
    search: q,
    preferences: sprayingColumnPreferences,
    viewKey,
  })

  return (
    <div className="flex flex-col gap-4">
      <FarmerTableToolbar
        table={table}
        preferences={sprayingColumnPreferences}
        search={search}
        onSearchChange={(value) => {
          setSearch(value)
          table.setPageIndex(0)
        }}
        searchLabel="Search spray programmes"
        isLoading={false}
        noun={SPRAY_NOUN}
        quickGroup={FARMER_GROUP}
      />
      <FarmerDataTable
        table={table}
        emptyMessage={
          programmes.length > 0
            ? 'No spray programmes match your filters.'
            : `No plantations in season ${season.name} yet. Record a sowing to start a spray schedule.`
        }
      />
    </div>
  )
}
