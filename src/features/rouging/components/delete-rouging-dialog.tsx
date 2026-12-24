import { useMutation, useQueryClient } from '@tanstack/react-query'
import { CircleAlert, Trash2 } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { deleteFieldRougingMutationOptions } from '../api/rougings.mutations'
import type { FieldRouging } from '../api/types'

type DeleteRougingDialogProps = {
  rouging: FieldRouging | null
  season: Season
  onClose: () => void
}

export function DeleteRougingDialog({ rouging, season, onClose }: DeleteRougingDialogProps) {
  const queryClient = useQueryClient()
  const remove = useMutation(deleteFieldRougingMutationOptions(queryClient, season))

  const handleDelete = async () => {
    if (!rouging) return
    const deleted = await remove.mutateAsync(rouging).catch(() => null)
    if (!deleted) return
    onClose()
  }

  return (
    <AlertDialog
      open={rouging !== null}
      onOpenChange={(open) => {
        if (!open && !remove.isPending) onClose()
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive dark:bg-destructive/20">
            <Trash2 />
          </AlertDialogMedia>
          <AlertDialogTitle>
            Delete this rouging on {rouging?.plantation.field.name}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            This removes the {rouging?.plantation.variety.name} rouging for{' '}
            {rouging?.plantation.field.farmer.name}. The plantation itself stays on the list.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {remove.error && (
          <Alert variant="destructive">
            <CircleAlert />
            <AlertTitle>Could not delete</AlertTitle>
            <AlertDescription>{remove.error.message}</AlertDescription>
          </Alert>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={remove.isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" disabled={remove.isPending} onClick={handleDelete}>
            {remove.isPending ? 'Deleting…' : 'Delete'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
