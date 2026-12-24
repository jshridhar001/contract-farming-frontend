import { Eye, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { FarmerField } from '../api/types'

type FieldRowActionsProps = {
  field: FarmerField
  canEdit: boolean
  onView: () => void
  onEdit: () => void
}

/** View and edit buttons for a field row. */
export function FieldRowActions({ field, canEdit, onView, onEdit }: FieldRowActionsProps) {
  const name = `${field.farmer.name}, ${field.name}`
  return (
    <div className="flex items-center justify-end gap-1 font-sans">
      <Button
        variant="ghost"
        size="icon-sm"
        title="View"
        aria-label={`View ${name}`}
        onClick={onView}
      >
        <Eye />
      </Button>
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
    </div>
  )
}
