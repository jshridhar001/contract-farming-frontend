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
import type { Season } from '@/features/seasons/api/seasons.queries'
import { createDispatchMutationOptions } from '../../api/dispatch.mutations'
import type { CreateSeedDispatchBody, SeedDispatchLine } from '../../api/types'
import type {
  DispatchableRequisition,
  DispatchLoad,
  DispatchMasters,
} from '../../lib/dispatchable'
import type { DispatchDetailsValues } from '../../schemas'
import { DetailsStep } from './details-step'
import { FormStepper, type DispatchStep } from './form-stepper'
import { RequisitionsStep } from './requisitions-step'

/** Today, or blank when today is outside the season. */
function defaultDispatchDate({ startDate, endDate }: Season) {
  const today = localDayKey(new Date().toISOString())
  return today >= startDate && today <= endDate ? today : ''
}

const weightOf = (value: string) => (value.trim() === '' ? null : Number(value))

const toBody = (
  season: Season,
  values: DispatchDetailsValues,
  lines: SeedDispatchLine[],
): CreateSeedDispatchBody => ({
  farmingSeasonId: season.id,
  dispatchDate: values.dispatchDate,
  truckNumber: values.truckNumber.trim(),
  toLocation: values.toLocation.trim(),
  driverMobileNumber: values.driverMobileNumber.trim() || null,
  gatePassNumber: values.gatePassNumber.trim() || null,
  weightSlipNumber: values.weightSlipNumber.trim() || null,
  grossWeightKg: weightOf(values.grossWeightKg),
  tareWeightKg: weightOf(values.tareWeightKg),
  remarks: values.remarks.trim() || null,
  lines: lines.map(({ unit, requisitionId, facility, seedSize, generation, bags }) => ({
    unit,
    requisitionId,
    facilityId: facility.id,
    seedSizeId: seedSize.id,
    generationId: generation.id,
    bags,
  })),
})

type DispatchFormProps = {
  season: Season
  requisitions: DispatchableRequisition[]
  masters: DispatchMasters
}

export function DispatchForm({ season, requisitions, masters }: DispatchFormProps) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const create = useMutation(createDispatchMutationOptions(queryClient))
  const [step, setStep] = useState<DispatchStep>(1)
  const [loads, setLoads] = useState<DispatchLoad[]>([])
  const [emptyDetails] = useState<DispatchDetailsValues>(() => ({
    dispatchDate: defaultDispatchDate(season),
    truckNumber: '',
    toLocation: '',
    driverMobileNumber: '',
    gatePassNumber: '',
    weightSlipNumber: '',
    grossWeightKg: '',
    tareWeightKg: '',
    remarks: '',
  }))
  // Lives here so that going back to the first step keeps what was typed.
  const [details, setDetails] = useState(emptyDetails)

  const isSaved = useRef(false)
  const hasEntries = () => !isSaved.current && (loads.length > 0 || details !== emptyDetails)
  const blocker = useBlocker({
    shouldBlockFn: hasEntries,
    enableBeforeUnload: hasEntries,
    withResolver: true,
  })

  const goTo = (next: DispatchStep) => {
    setStep(next)
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="flex flex-col gap-6">
      <FormStepper current={step} onBackTo={goTo} />

      {step === 1 ? (
        <RequisitionsStep
          season={season.name}
          requisitions={requisitions}
          masters={masters}
          loads={loads}
          onLoadsChange={setLoads}
          onNext={() => goTo(2)}
        />
      ) : (
        <DetailsStep
          season={season}
          loads={loads}
          initialValues={details}
          onValuesChange={setDetails}
          onBack={() => goTo(1)}
          error={create.error?.message ?? null}
          onSubmit={async (values) => {
            const lines = loads.flatMap((load) => load.lines)
            try {
              await create.mutateAsync({ body: toBody(season, values, lines), lines })
            } catch {
              // Shown above the buttons from `create.error`; the form keeps what was typed.
              return
            }
            isSaved.current = true
            await navigate({ to: '/admin/dispatch', search: { tab: 'entries' } })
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
            <AlertDialogTitle>Leave without creating the dispatch?</AlertDialogTitle>
            <AlertDialogDescription>
              The requisitions and details you entered will be lost.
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
