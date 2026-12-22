import { useState } from 'react'
import { CalendarMinus, CircleAlert, UserX } from 'lucide-react'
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
import { Field, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'

type RosterDialogProps = {
  /** Farmer name, or `null` when closed. */
  name: string | null
  seasonName: string
  isPending: boolean
  /** Why the last attempt failed, e.g. the farmer already holds contracts. */
  error: string | null
  onClose: () => void
}

export function WithdrawFromRosterDialog({
  name,
  seasonName,
  isPending,
  error,
  onConfirm,
  onClose,
}: RosterDialogProps & { onConfirm: (remarks: string) => void }) {
  const [remarks, setRemarks] = useState('')

  return (
    <AlertDialog
      open={name !== null}
      onOpenChange={(open) => {
        if (open || isPending) return
        setRemarks('')
        onClose()
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-warning/10 text-warning dark:bg-warning/20">
            <UserX />
          </AlertDialogMedia>
          <AlertDialogTitle>Withdraw {name} from season {seasonName}?</AlertDialogTitle>
          <AlertDialogDescription>
            They stay on the list as withdrawn and can be selected again later. Farmers who
            already hold contracts this season cannot be withdrawn.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <Field>
          <FieldLabel htmlFor="withdraw-remarks">
            Reason <span className="font-normal text-muted-foreground">(optional)</span>
          </FieldLabel>
          <Textarea
            id="withdraw-remarks"
            value={remarks}
            maxLength={500}
            placeholder="For example, chose not to sow this year"
            onChange={(event) => setRemarks(event.target.value)}
          />
        </Field>
        {error && (
          <Alert variant="destructive">
            <CircleAlert />
            <AlertTitle>Could not withdraw</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isPending}
            onClick={() => onConfirm(remarks.trim())}
          >
            {isPending ? 'Withdrawing…' : 'Withdraw'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export function RemoveFromRosterDialog({
  name,
  seasonName,
  isPending,
  error,
  onConfirm,
  onClose,
}: RosterDialogProps & { onConfirm: () => void }) {
  return (
    <AlertDialog
      open={name !== null}
      onOpenChange={(open) => {
        if (!open && !isPending) onClose()
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive dark:bg-destructive/20">
            <CalendarMinus />
          </AlertDialogMedia>
          <AlertDialogTitle>
            Remove {name} from season {seasonName}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Use this for a farmer added by mistake. The farmer stays in the farmers master. Once
            they have any records this season they cannot be removed; withdraw them instead.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && (
          <Alert variant="destructive">
            <CircleAlert />
            <AlertTitle>Could not remove</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" disabled={isPending} onClick={onConfirm}>
            {isPending ? 'Removing…' : 'Remove'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
