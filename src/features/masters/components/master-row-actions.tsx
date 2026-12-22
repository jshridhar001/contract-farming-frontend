import { MoreHorizontal, Pencil, PowerOff, RotateCcw, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

type MasterRowActionsProps = {
  name: string
  isActive: boolean
  onEdit: () => void
  onToggleActive: () => void
  onDelete: () => void
}

export function MasterRowActions({
  name,
  isActive,
  onEdit,
  onToggleActive,
  onDelete,
}: MasterRowActionsProps) {
  return (
    <div className="flex items-center justify-end gap-1 font-sans">
      <Button variant="ghost" size="sm" onClick={onEdit}>
        Edit
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" aria-label={`More actions for ${name}`} />}
        >
          <MoreHorizontal />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem onClick={onEdit}>
            <Pencil />
            Edit
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {isActive ? (
            <DropdownMenuItem variant="destructive" onClick={onToggleActive}>
              <PowerOff />
              Deactivate
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem onClick={onToggleActive}>
              <RotateCcw />
              Reactivate
            </DropdownMenuItem>
          )}
          <DropdownMenuItem variant="destructive" onClick={onDelete}>
            <Trash2 />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
