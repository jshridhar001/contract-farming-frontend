import { SegmentedControl } from '@/components/shared/segmented-control'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { formatNumber } from '@/lib/format'
import type { SeedRequisition } from '../api/types'
import type { RequisitionUnitParam } from '../schemas'
import { RequisitionsTable, type RequisitionActions } from './requisitions-table'

type EntriesTabProps = RequisitionActions & {
  season: Season
  /** Prefix for the remembered settings of both tables. */
  viewKey: string
  requisitions: SeedRequisition[]
  unit: RequisitionUnitParam
  onUnitChange: (unit: RequisitionUnitParam) => void
}

export function EntriesTab({
  season,
  viewKey,
  requisitions,
  unit,
  onUnitChange,
  ...actions
}: EntriesTabProps) {
  const acres = requisitions.filter((requisition) => requisition.unit === 'ACRES')
  const bags = requisitions.filter((requisition) => requisition.unit === 'BAGS')

  const option = (value: RequisitionUnitParam, label: string, count: number) => ({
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
        label="Requisitions recorded in"
        options={[option('acres', 'Acres', acres.length), option('bags', 'Bags', bags.length)]}
        value={unit}
        onChange={onUnitChange}
      />
      {/* Each unit has its own columns and saved layout, so its settings are kept apart. */}
      <RequisitionsTable
        key={unit}
        season={season}
        viewKey={`${viewKey}:${unit}`}
        unit={unit}
        requisitions={unit === 'acres' ? acres : bags}
        {...actions}
      />
    </div>
  )
}
