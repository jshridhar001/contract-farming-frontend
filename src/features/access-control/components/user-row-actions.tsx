import { MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { AdminUser } from '../api/types'
import { ImpersonateButton } from './impersonate-button'
import { useUserActions } from './user-actions-context'

function BlockedHint({ reason }: { reason: string | null }) {
  if (!reason) return null
  return <span className="block text-xs text-muted-foreground">{reason}</span>
}

export function UserRowActions({ user }: { user: AdminUser }) {
  const actions = useUserActions()
  const editBlock = actions.getEditBlock(user)
  const deleteBlock = actions.getDeleteBlock(user)

  return (
    <div className="flex items-center justify-end gap-2 font-sans">
      <Button variant="ghost" size="sm" onClick={() => actions.onViewDetails(user)}>
        Details
      </Button>
      <ImpersonateButton
        blockedReason={actions.getImpersonationBlock(user)}
        onClick={() => actions.onImpersonate(user)}
      />
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" aria-label={`More actions for ${user.name}`} />}
        >
          <MoreHorizontal />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuItem disabled={editBlock !== null} onClick={() => actions.onEdit(user)}>
            <Pencil />
            <span>
              Edit user
              <BlockedHint reason={editBlock} />
            </span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            disabled={deleteBlock !== null}
            onClick={() => actions.onDelete(user)}
          >
            <Trash2 />
            <span>
              Delete user
              <BlockedHint reason={deleteBlock} />
            </span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
