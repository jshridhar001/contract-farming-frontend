import { History, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'

type RecordActionsProps = {
  /** Names the record for screen readers. */
  name: string
  canEdit: boolean
  onEdit: () => void
  onHistory: () => void
}

/** Edit and history buttons for a table row. */
export function RecordActions({ name, canEdit, onEdit, onHistory }: RecordActionsProps) {
  return (
    <div className="flex items-center justify-end gap-1 font-sans">
      <Button
        variant="ghost"
        size="icon-sm"
        title="Edit"
        aria-label={`Edit ${name}`}
        disabled={!canEdit}
        onClick={onEdit}
      >
        <Pencil />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        title="History"
        aria-label={`History of ${name}`}
        onClick={onHistory}
      >
        <History />
      </Button>
    </div>
  )
}
