import { DragDropProvider } from '@dnd-kit/react'
import { isSortable, useSortable } from '@dnd-kit/react/sortable'
import type { GroupingState, RowData } from '@tanstack/react-table'
import { GripVertical, Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { FarmerTable } from '../use-farmer-table'
import { getColumnLabel, isActionsColumn, moveItem } from './helpers'

const SORTABLE_TYPE = 'farmer-grouping'

type SortableGroupRowProps = {
  id: string
  index: number
  label: string
  onRemove: () => void
}

function SortableGroupRow({ id, index, label, onRemove }: SortableGroupRowProps) {
  const { ref, isDragging } = useSortable({ id, index, type: SORTABLE_TYPE, accept: SORTABLE_TYPE })

  return (
    <div
      ref={ref}
      className="flex min-h-10 cursor-grab items-center gap-3 rounded-lg border bg-card px-3"
      style={{ opacity: isDragging ? 0.6 : 1 }}
    >
      <GripVertical className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      <span className="flex size-6 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
        {index + 1}
      </span>
      <span className="min-w-0 flex-1 truncate text-sm font-medium">{label}</span>
      <Button variant="ghost" size="icon-sm" aria-label={`Stop grouping by ${label}`} onClick={onRemove}>
        <X />
      </Button>
    </div>
  )
}

type GroupingTabProps<TData extends RowData> = {
  table: FarmerTable<TData>
  grouping: GroupingState
  onGroupingChange: (next: GroupingState) => void
}

export function GroupingTab<TData extends RowData>({
  table,
  grouping,
  onGroupingChange,
}: GroupingTabProps<TData>) {
  const groupable = table
    .getAllLeafColumns()
    .filter((column) => !isActionsColumn(column.id) && column.getCanGroup())
  const available = groupable.filter((column) => !grouping.includes(column.id))
  const labelOf = (id: string) => {
    const column = groupable.find((entry) => entry.id === id)
    return column ? getColumnLabel(column) : id
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-medium">Grouped by</h3>
          {grouping.length > 0 && (
            <Button variant="ghost" size="sm" onClick={() => onGroupingChange([])}>
              Clear all
            </Button>
          )}
        </div>
        {grouping.length === 0 ? (
          <p className="rounded-lg border border-dashed px-3 py-4 text-sm text-muted-foreground">
            Add columns from the list below. Drag them to set which grouping comes first.
          </p>
        ) : (
          <DragDropProvider
            onDragEnd={(event) => {
              if (event.canceled) return
              const { source } = event.operation
              if (!isSortable(source) || source.initialIndex === source.index) return
              onGroupingChange(moveItem(grouping, source.initialIndex, source.index))
            }}
          >
            <div className="flex flex-col gap-2">
              {grouping.map((id, index) => (
                <SortableGroupRow
                  key={id}
                  id={id}
                  index={index}
                  label={labelOf(id)}
                  onRemove={() => onGroupingChange(grouping.filter((entry) => entry !== id))}
                />
              ))}
            </div>
          </DragDropProvider>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h3 className="text-sm font-medium">Available columns</h3>
        {available.length === 0 ? (
          <p className="text-sm text-muted-foreground">Every groupable column is in use.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {available.map((column) => (
              <div
                key={column.id}
                className="flex min-h-10 items-center justify-between gap-3 rounded-lg border bg-card px-3"
              >
                <span className="truncate text-sm font-medium">{getColumnLabel(column)}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onGroupingChange([...grouping, column.id])}
                >
                  <Plus data-icon="inline-start" />
                  Add
                </Button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
