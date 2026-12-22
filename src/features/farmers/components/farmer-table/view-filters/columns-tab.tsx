import { DragDropProvider } from '@dnd-kit/react'
import { isSortable, useSortable } from '@dnd-kit/react/sortable'
import type { ColumnOrderState, ColumnVisibilityState, RowData } from '@tanstack/react-table'
import { GripVertical } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { formatNumber } from '@/lib/format'
import { type ColumnPreferencesStore, readColumnPreferences } from '../column-preferences'
import type { FarmerTable } from '../use-farmer-table'
import { getColumnLabel, moveItem, orderedColumnIds } from './helpers'

const SORTABLE_TYPE = 'farmer-column'

type SortableColumnRowProps = {
  id: string
  index: number
  label: string
  visible: boolean
  canHide: boolean
  onVisibleChange: (visible: boolean) => void
}

function SortableColumnRow({
  id,
  index,
  label,
  visible,
  canHide,
  onVisibleChange,
}: SortableColumnRowProps) {
  const { ref, isDragging } = useSortable({ id, index, type: SORTABLE_TYPE, accept: SORTABLE_TYPE })

  return (
    <div
      ref={ref}
      className="flex min-h-10 cursor-grab items-center gap-3 rounded-lg border bg-card px-3"
      style={{ opacity: isDragging ? 0.6 : 1 }}
    >
      <GripVertical className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      <span className="min-w-0 flex-1 truncate text-sm font-medium">{label}</span>
      <Switch
        checked={visible}
        disabled={!canHide}
        aria-label={`Show ${label}`}
        onCheckedChange={onVisibleChange}
      />
    </div>
  )
}

type ColumnsTabProps<TData extends RowData> = {
  table: FarmerTable<TData>
  preferences: ColumnPreferencesStore
  columnVisibility: ColumnVisibilityState
  columnOrder: ColumnOrderState
  onColumnVisibilityChange: (next: ColumnVisibilityState) => void
  onColumnOrderChange: (next: ColumnOrderState) => void
}

export function ColumnsTab<TData extends RowData>({
  table,
  preferences,
  columnVisibility,
  columnOrder,
  onColumnVisibilityChange,
  onColumnOrderChange,
}: ColumnsTabProps<TData>) {
  const leafColumns = table.getAllLeafColumns()
  const orderedIds = orderedColumnIds(
    columnOrder,
    leafColumns.map((column) => column.id),
  )
  const visibleCount = orderedIds.filter((id) => columnVisibility[id] !== false).length
  const hiddenCount = orderedIds.length - visibleCount

  const setVisible = (columnId: string, visible: boolean) => {
    const next = { ...columnVisibility }
    if (visible) delete next[columnId]
    else next[columnId] = false
    onColumnVisibilityChange(next)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {hiddenCount > 0 ? `${formatNumber(hiddenCount)} hidden` : 'All columns visible'}
        </p>
        <div className="flex flex-wrap gap-1">
          <Button variant="ghost" size="sm" onClick={() => onColumnVisibilityChange({})}>
            Show all
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              preferences.getState().setDefaults({ columnVisibility, columnOrder })
              toast.success('Saved as your default columns')
            }}
          >
            Set default
          </Button>
          <Button
            variant="ghost"
            size="sm"
            title="Forget your saved default and use the standard columns"
            onClick={() => {
              preferences.getState().clearDefaults()
              const defaults = readColumnPreferences(preferences)
              onColumnVisibilityChange(defaults.columnVisibility)
              onColumnOrderChange(defaults.columnOrder)
              toast.success('Back to the standard columns')
            }}
          >
            Clear
          </Button>
        </div>
      </div>

      <DragDropProvider
        onDragEnd={(event) => {
          if (event.canceled) return
          const { source } = event.operation
          if (!isSortable(source) || source.initialIndex === source.index) return
          onColumnOrderChange(moveItem(orderedIds, source.initialIndex, source.index))
        }}
      >
        <div className="flex flex-col gap-2">
          {orderedIds.map((id, index) => {
            const column = leafColumns.find((entry) => entry.id === id)
            if (!column) return null
            const visible = columnVisibility[id] !== false
            return (
              <SortableColumnRow
                key={id}
                id={id}
                index={index}
                label={getColumnLabel(column)}
                visible={visible}
                canHide={column.getCanHide() && (visibleCount > 1 || !visible)}
                onVisibleChange={(next) => setVisible(id, next)}
              />
            )
          })}
        </div>
      </DragDropProvider>
    </div>
  )
}
