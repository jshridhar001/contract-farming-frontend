import { SegmentedControl } from '@/components/shared/segmented-control'
import type { SeedDispatch } from '../api/types'
import { toLineRows } from '../lib/summary'
import { DISPATCH_VIEWS, type DispatchView } from '../schemas'
import { LinesTab } from './lines-tab'
import { TrucksTab } from './trucks-tab'

const VIEW_LABELS: Record<DispatchView, string> = { trucks: 'Trucks', lines: 'Dispatch lots' }

type EntriesTabProps = {
  season: string
  /** Prefix for the remembered settings of both tables. */
  viewKey: string
  dispatches: SeedDispatch[]
  view: DispatchView
  onViewChange: (view: DispatchView) => void
}

export function EntriesTab({ season, viewKey, dispatches, view, onViewChange }: EntriesTabProps) {
  return (
    <div className="flex flex-col gap-4">
      <SegmentedControl
        label="Show entries as"
        options={DISPATCH_VIEWS.map((value) => ({ value, label: VIEW_LABELS[value] }))}
        value={view}
        onChange={onViewChange}
      />
      {view === 'trucks' ? (
        <TrucksTab season={season} viewKey={`${viewKey}:trucks`} dispatches={dispatches} />
      ) : (
        <LinesTab season={season} viewKey={`${viewKey}:lines`} lines={toLineRows(dispatches)} />
      )}
    </div>
  )
}
