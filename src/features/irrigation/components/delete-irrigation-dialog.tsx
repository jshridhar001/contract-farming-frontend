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
import { deleteFieldIrrigationMutationOptions } from '../api/irrigations.mutations'
import type { FieldIrrigation } from '../api/types'

type DeleteIrrigationDialogProps = {
  irrigation: FieldIrrigation | null
  season: Season
  onClose: () => void
}

export function DeleteIrrigationDialog({
  irrigation,
  season,
  onClose,
}: DeleteIrrigationDialogProps) {
  const queryClient = useQueryClient()
  const remove = useMutation(deleteFieldIrrigationMutationOptions(queryClient, season))

  const handleDelete = async () => {
    if (!irrigation) return
    const deleted = await remove.mutateAsync(irrigation).catch(() => null)
    if (!deleted) return
    onClose()
  }

  return (
    <AlertDialog
      open={irrigation !== null}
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
            Delete cycle {irrigation?.cycleNumber} on {irrigation?.field.name}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            This removes the irrigation for {irrigation?.field.farmer.name}. The field itself stays
            on the list.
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
