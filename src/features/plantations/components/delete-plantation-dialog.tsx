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
import { deleteFieldPlantationMutationOptions } from '../api/plantations.mutations'
import type { FieldPlantation } from '../api/types'

type DeletePlantationDialogProps = {
  plantation: FieldPlantation | null
  season: Season
  onClose: () => void
}

export function DeletePlantationDialog({
  plantation,
  season,
  onClose,
}: DeletePlantationDialogProps) {
  const queryClient = useQueryClient()
  const remove = useMutation(deleteFieldPlantationMutationOptions(queryClient, season))

  const handleDelete = async () => {
    if (!plantation) return
    const deleted = await remove.mutateAsync(plantation).catch(() => null)
    if (!deleted) return
    onClose()
  }

  return (
    <AlertDialog
      open={plantation !== null}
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
            Delete this plantation on {plantation?.field.name}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            This removes the {plantation?.variety.name} sowing for {plantation?.field.farmer.name}.
            The field itself stays on the list.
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
