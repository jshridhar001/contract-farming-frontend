import { ArrowRightLeft, MoreHorizontal, PowerOff, RotateCcw, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

type SeasonRowActionsProps = {
  name: string
  isActive: boolean
  isSelected: boolean
  onSwitch: () => void
  onToggleActive: () => void
  onDelete: () => void
}

export function SeasonRowActions({
  name,
  isActive,
  isSelected,
  onSwitch,
  onToggleActive,
  onDelete,
}: SeasonRowActionsProps) {
  return (
    <div className="flex items-center justify-end gap-1 font-sans">
      {!isSelected && (
        <Button variant="ghost" size="sm" onClick={onSwitch}>
          Switch to
        </Button>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="ghost" size="icon-sm" aria-label={`More actions for season ${name}`} />
          }
        >
          <MoreHorizontal />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuItem disabled={isSelected} onClick={onSwitch}>
            <ArrowRightLeft />
            Switch to this season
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
