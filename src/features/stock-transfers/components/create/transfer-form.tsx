import { useRef, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useBlocker, useNavigate } from '@tanstack/react-router'
import { TriangleAlert } from 'lucide-react'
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
import { localDayKey } from '@/features/farmers/components/farmer-table/labels'
import type { RosterEntry } from '@/features/farmers/api/types'
import type { Season } from '@/features/seasons/api/seasons.queries'
import type { ContractFarmer, NamedRecord } from '@/features/seed-contracts/api/types'
import { createTransferMutationOptions } from '../../api/mutations'
import { emptyLine, rosterFarmer, type DraftLine, type TransferMasters } from '../../lib/draft'
import { transferFarmersSchema, type TransferDetailsValues } from '../../schemas'
import { DetailsStep } from './details-step'
import { FarmersStep } from './farmers-step'
import { FormStepper, type TransferStep } from './form-stepper'

export type ResolvedLine = {
  variety: NamedRecord
  seedSize: NamedRecord
  generation: NamedRecord
  bags: number
}

function defaultTransferDate({ startDate, endDate }: Season) {
  const today = localDayKey(new Date().toISOString())
  return today >= startDate && today <= endDate ? today : ''
}

const weightOf = (value: string) => (value.trim() === '' ? null : Number(value))

function validateStep(fromFarmerId: string, toFarmerId: string, lines: DraftLine[]) {
  const errors: Record<string, string> = {}
  const farmers = transferFarmersSchema.safeParse({ fromFarmerId, toFarmerId })
  if (!farmers.success) {
    for (const issue of farmers.error.issues) {
      const key = String(issue.path[0] ?? '')
      if (key && !errors[key]) errors[key] = issue.message
    }
  }

  if (lines.length === 0) errors.lines = 'Add at least one line'

  const seen = new Set<string>()
  for (const line of lines) {
    if (!line.varietyId) errors[`line-${line.key}-variety`] = 'Choose a variety'
    if (!line.seedSizeId) errors[`line-${line.key}-size`] = 'Choose a seed size'
    if (!line.generationId) errors[`line-${line.key}-generation`] = 'Choose a generation'
    const bags = Number(line.bags)
    if (!Number.isInteger(bags) || bags <= 0) errors[`line-${line.key}-bags`] = 'Enter whole bags'
    const key = `${line.varietyId}:${line.seedSizeId}:${line.generationId}`
    if (line.varietyId && line.seedSizeId && line.generationId) {
      if (seen.has(key)) errors.lines = 'The same variety, size and generation cannot appear twice'
      seen.add(key)
    }
  }
  return errors
}

function resolveLines(lines: DraftLine[], masters: TransferMasters): ResolvedLine[] {
  return lines.map((line) => {
    const size = masters.sizes.find(
      (row) => row.varietyId === line.varietyId && row.seedSizeId === line.seedSizeId,
    )
    const generation = masters.generations.find((row) => row.id === line.generationId)
    return {
      variety: size?.variety ?? { id: line.varietyId, name: line.varietyId },
      seedSize: size?.seedSize ?? { id: line.seedSizeId, name: line.seedSizeId },
      generation: generation ?? { id: line.generationId, name: line.generationId },
      bags: Number(line.bags),
    }
  })
}

type TransferFormProps = {
  season: Season
  roster: RosterEntry[]
  masters: TransferMasters
}

export function TransferForm({ season, roster, masters }: TransferFormProps) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const create = useMutation(createTransferMutationOptions(queryClient))
  const [step, setStep] = useState<TransferStep>(1)
  const [fromFarmerId, setFromFarmerId] = useState('')
  const [toFarmerId, setToFarmerId] = useState('')
  const [lines, setLines] = useState<DraftLine[]>(() => [emptyLine()])
  const [stepErrors, setStepErrors] = useState<Record<string, string>>({})
  const [emptyDetails] = useState<TransferDetailsValues>(() => ({
    transferDate: defaultTransferDate(season),
    truckNumber: '',
    toLocation: '',
    driverMobileNumber: '',
    gatePassNumber: '',
    weightSlipNumber: '',
    grossWeightKg: '',
    tareWeightKg: '',
    remarks: '',
  }))
  const [details, setDetails] = useState(emptyDetails)

  const isSaved = useRef(false)
  const hasEntries = () =>
    !isSaved.current &&
    (fromFarmerId !== '' ||
      toFarmerId !== '' ||
      lines.some((line) => line.varietyId || line.seedSizeId || line.generationId || line.bags) ||
      details !== emptyDetails)
  const blocker = useBlocker({
    shouldBlockFn: hasEntries,
    enableBeforeUnload: hasEntries,
    withResolver: true,
  })

  const selected = (id: string): ContractFarmer | null => {
    const entry = roster.find((row) => row.farmer.id === id)
    return entry ? rosterFarmer(entry) : null
  }

  const goTo = (next: TransferStep) => {
    setStep(next)
    window.scrollTo({ top: 0 })
  }

  const goToDetails = () => {
    const errors = validateStep(fromFarmerId, toFarmerId, lines)
    setStepErrors(errors)
    if (Object.keys(errors).length > 0) return
    const destination = selected(toFarmerId)
    setDetails((current) => ({
      ...current,
      toLocation: current.toLocation.trim() === '' ? (destination?.name ?? '') : current.toLocation,
    }))
    goTo(2)
  }

  const fromFarmer = selected(fromFarmerId)
  const toFarmer = selected(toFarmerId)

  return (
    <div className="flex flex-col gap-6">
      <FormStepper current={step} onBackTo={goTo} />

      {step === 1 || !fromFarmer || !toFarmer ? (
        <FarmersStep
          season={season.name}
          roster={roster}
          masters={masters}
          fromFarmerId={fromFarmerId}
          toFarmerId={toFarmerId}
          lines={lines}
          errors={stepErrors}
          onFromFarmerId={(id) => {
            setFromFarmerId(id)
            if (id === toFarmerId) setToFarmerId('')
          }}
          onToFarmerId={setToFarmerId}
          onLinesChange={setLines}
          onNext={goToDetails}
        />
      ) : (
        <DetailsStep
          season={season}
          fromFarmer={fromFarmer}
          toFarmer={toFarmer}
          lines={resolveLines(lines, masters)}
          initialValues={details}
          onValuesChange={setDetails}
          onBack={() => goTo(1)}
          error={create.error?.message ?? null}
          onSubmit={async (values) => {
            try {
              await create.mutateAsync({
                farmingSeasonId: season.id,
                transferDate: values.transferDate,
                fromFarmerId,
                toFarmerId,
                toLocation: values.toLocation.trim(),
                truckNumber: values.truckNumber.trim(),
                driverMobileNumber: values.driverMobileNumber.trim() || null,
                gatePassNumber: values.gatePassNumber.trim() || null,
                weightSlipNumber: values.weightSlipNumber.trim() || null,
                grossWeightKg: weightOf(values.grossWeightKg),
                tareWeightKg: weightOf(values.tareWeightKg),
                remarks: values.remarks.trim() || null,
                lines: lines.map((line) => ({
                  varietyId: line.varietyId,
                  seedSizeId: line.seedSizeId,
                  generationId: line.generationId,
                  bags: Number(line.bags),
                })),
              })
            } catch {
              return
            }
            isSaved.current = true
            await navigate({ to: '/admin/stock-transfers', search: { tab: 'entries' } })
          }}
        />
      )}

      <AlertDialog
        open={blocker.status === 'blocked'}
        onOpenChange={(open) => {
          if (!open) blocker.reset?.()
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-warning/10 text-warning dark:bg-warning/20">
              <TriangleAlert />
            </AlertDialogMedia>
            <AlertDialogTitle>Leave without creating the transfer?</AlertDialogTitle>
            <AlertDialogDescription>
              The farmers, bags and details you entered will be lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep editing</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => blocker.proceed?.()}>
              Leave
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
