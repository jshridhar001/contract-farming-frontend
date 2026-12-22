import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { CircleAlert } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldTitle,
} from '@/components/ui/field'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { setFarmerStatusMutationOptions } from '../api/farmers.mutations'
import { FARMER_STATUSES, type FarmerStatus } from '../api/types'
import type { FarmerRef } from './farmer-actions'

const STATUS_COPY: Record<FarmerStatus, { title: string; description: string }> = {
  ACTIVE: {
    title: 'Active',
    description: 'Can be added to seasons and picked on new records.',
  },
  INACTIVE: {
    title: 'Inactive',
    description: 'No longer farming with us. Kept for history and hidden from pickers.',
  },
  BLACKLISTED: {
    title: 'Blacklisted',
    description: 'Must not be contracted again. Kept for history and hidden from pickers.',
  },
}

type FarmerStatusDialogProps = {
  farmer: FarmerRef | null
  onClose: () => void
}

export function FarmerStatusDialog({ farmer, onClose }: FarmerStatusDialogProps) {
  return (
    <Dialog
      open={farmer !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent className="sm:max-w-md">
        {farmer && <FarmerStatusForm key={farmer.id} farmer={farmer} onDone={onClose} />}
      </DialogContent>
    </Dialog>
  )
}

function FarmerStatusForm({ farmer, onDone }: { farmer: FarmerRef; onDone: () => void }) {
  const queryClient = useQueryClient()
  const [status, setStatus] = useState<FarmerStatus>(farmer.status)
  const mutation = useMutation(setFarmerStatusMutationOptions(queryClient))

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        if (status === farmer.status) {
          onDone()
          return
        }
        mutation.mutate({ id: farmer.id, status }, { onSuccess: onDone })
      }}
    >
      <DialogHeader>
        <DialogTitle>Change status</DialogTitle>
        <DialogDescription>
          Set whether {farmer.name} can be contracted. Seasons they already joined are not changed.
        </DialogDescription>
      </DialogHeader>

      <RadioGroup
        value={status}
        onValueChange={(value) => {
          const next = FARMER_STATUSES.find((option) => option === value)
          if (next) setStatus(next)
        }}
      >
        {FARMER_STATUSES.map((option) => (
          <FieldLabel key={option} htmlFor={`farmer-status-${option}`}>
            <Field orientation="horizontal">
              <RadioGroupItem value={option} id={`farmer-status-${option}`} />
              <FieldContent>
                <FieldTitle>{STATUS_COPY[option].title}</FieldTitle>
                <FieldDescription>{STATUS_COPY[option].description}</FieldDescription>
              </FieldContent>
            </Field>
          </FieldLabel>
        ))}
      </RadioGroup>

      {mutation.isError && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Could not change the status</AlertTitle>
          <AlertDescription>{mutation.error.message}</AlertDescription>
        </Alert>
      )}

      <DialogFooter>
        <DialogClose render={<Button variant="outline" type="button" />}>Cancel</DialogClose>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Saving…' : 'Save status'}
        </Button>
      </DialogFooter>
    </form>
  )
}
