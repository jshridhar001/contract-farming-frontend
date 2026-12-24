import { CircleAlert, Undo2 } from 'lucide-react'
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
import { formatDate, formatNumber } from '@/lib/format'
import type { NikasiGatePass } from '../api/types'
import { stockLabel } from '../lib/summary'

type CancelNikasiDialogProps = {
  /** `null` while closed. */
  pass: NikasiGatePass | null
  isPending: boolean
  error: string | null
  onConfirm: () => void
  onClose: () => void
}

export function CancelNikasiDialog({
  pass,
  isPending,
  error,
  onConfirm,
  onClose,
}: CancelNikasiDialogProps) {
  return (
    <AlertDialog
      open={pass !== null}
      onOpenChange={(open) => {
        if (!open && !isPending) onClose()
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-warning/10 text-warning dark:bg-warning/20">
            <Undo2 />
          </AlertDialogMedia>
          <AlertDialogTitle>Cancel this gate pass?</AlertDialogTitle>
          <AlertDialogDescription>
            {pass &&
              `${formatNumber(pass.bags)} bags of ${stockLabel(pass)}, taken out on ${formatDate(pass.gatePassDate)}, go back to ${pass.facility.name}. The pass stays on the list as cancelled, and this cannot be undone.`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && (
          <Alert variant="destructive">
            <CircleAlert />
            <AlertTitle>Could not cancel</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Keep gate pass</AlertDialogCancel>
          <AlertDialogAction variant="destructive" disabled={isPending} onClick={onConfirm}>
            {isPending ? 'Cancelling…' : 'Cancel gate pass'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
