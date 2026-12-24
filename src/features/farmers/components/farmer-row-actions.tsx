import {
  CalendarMinus,
  CalendarPlus,
  Eye,
  History,
  MoreHorizontal,
  Pencil,
  RotateCcw,
  ShieldAlert,
  Trash2,
  UserX,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

type FarmerRowActionsProps = {
  name: string
  onView: () => void
  onEdit: () => void
  onHistory: () => void
  onChangeStatus: () => void
  onDelete: () => void
  /** Label of the "add to season" item, or `undefined` when it does not apply. */
  addToSeasonLabel?: string | undefined
  onAddToSeason: () => void
}

export function FarmerRowActions({
  name,
  onView,
  onEdit,
  onHistory,
  onChangeStatus,
  onDelete,
  addToSeasonLabel,
  onAddToSeason,
}: FarmerRowActionsProps) {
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
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuItem onClick={onView}>
            <Eye />
            View details
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onEdit}>
            <Pencil />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onHistory}>
            <History />
            History
          </DropdownMenuItem>
          {addToSeasonLabel && (
            <DropdownMenuItem onClick={onAddToSeason}>
              <CalendarPlus />
              {addToSeasonLabel}
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={onChangeStatus}>
            <ShieldAlert />
            Change status
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onClick={onDelete}>
            <Trash2 />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

type RosterRowActionsProps = {
  name: string
  isWithdrawn: boolean
  onView: () => void
  onEdit: () => void
  onHistory: () => void
  onWithdraw: () => void
  onReselect: () => void
  onRemove: () => void
}

export function RosterRowActions({
  name,
  isWithdrawn,
  onView,
  onEdit,
  onHistory,
  onWithdraw,
  onReselect,
  onRemove,
}: RosterRowActionsProps) {
  return (
    <div className="flex items-center justify-end gap-1 font-sans">
      <Button variant="ghost" size="sm" onClick={onView}>
        View
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" aria-label={`More actions for ${name}`} />}
        >
          <MoreHorizontal />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuItem onClick={onView}>
            <Eye />
            View farmer
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onEdit}>
            <Pencil />
            Edit farmer
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onHistory}>
            <History />
            Farmer history
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {isWithdrawn ? (
            <DropdownMenuItem onClick={onReselect}>
              <RotateCcw />
              Select again
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem onClick={onWithdraw}>
              <UserX />
              Withdraw from season
            </DropdownMenuItem>
          )}
          <DropdownMenuItem variant="destructive" onClick={onRemove}>
            <CalendarMinus />
            Remove from season
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
