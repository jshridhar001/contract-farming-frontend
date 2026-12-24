import { Eye, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { FieldIrrigation } from '../api/types'

type IrrigationRowActionsProps = {
  irrigation: FieldIrrigation
  canEdit: boolean
  onView: () => void
  onEdit: () => void
  onDelete: () => void
}

/** View, edit and delete actions for an irrigation row. */
export function IrrigationRowActions({
  irrigation,
  canEdit,
  onView,
  onEdit,
  onDelete,
}: IrrigationRowActionsProps) {
  const name = `${irrigation.field.farmer.name}, ${irrigation.field.name}, cycle ${irrigation.cycleNumber}`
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
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="ghost" size="icon-sm" aria-label={`More actions for ${name}`} />
          }
        >
          <MoreHorizontal />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem onClick={onView}>
            <Eye />
            View details
          </DropdownMenuItem>
          <DropdownMenuItem disabled={!canEdit} onClick={onEdit}>
            <Pencil />
            Edit
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" disabled={!canEdit} onClick={onDelete}>
            <Trash2 />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
