import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CircleAlert, SprayCan } from 'lucide-react'
import { useAppForm } from '@/components/form/form-hook'
import { FixedDetails } from '@/components/shared/fixed-details'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { FormSection } from '@/features/farmers/components/farmer-form-section'
import { localDayKey } from '@/features/farmers/components/farmer-table/labels'
import { sessionQueryOptions } from '@/features/auth/api/auth.queries'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { parseDateOnlyString } from '@/lib/date-only'
import { formatDate, formatDecimal } from '@/lib/format'
import { recordSprayDoneMutationOptions } from '../api/sprays.mutations'
import { SPRAY_CHEMICALS, SPRAY_STICKERS, type SprayProgramme } from '../api/types'
import { LATE_BLIGHT_LABELS, dueSprayRow, nextWorkDueLabel } from '../lib/schedule'
import {
  EMPTY_SPRAY_DONE_FORM,
  sprayDoneFormSchema,
  type SprayDoneFormValues,
} from '../schemas'
import { SprayPhotos } from './spray-photos'

type SprayDoneSheetProps = {
  open: boolean
  programme: SprayProgramme
  season: Season
  onClose: () => void
}

function defaultDate({ startDate, endDate }: Season) {
  const today = localDayKey(new Date().toISOString())
  return today >= startDate && today <= endDate ? today : ''
}

function entryLabel(season: Season) {
  const key = defaultDate(season)
  const parsed = key ? parseDateOnlyString(key) : undefined
  return parsed ? formatDate(parsed) : 'Today'
}

export function SprayDoneSheet({ open, programme, season, onClose }: SprayDoneSheetProps) {
  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      <SheetContent
        side="right"
        className="gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-xl"
      >
        {open && <SprayDoneForm programme={programme} season={season} onDone={onClose} />}
      </SheetContent>
    </Sheet>
  )
}

function SprayDoneForm({
  programme,
  season,
  onDone,
}: {
  programme: SprayProgramme
  season: Season
  onDone: () => void
}) {
  const queryClient = useQueryClient()
  const session = useQuery(sessionQueryOptions())
  const save = useMutation(recordSprayDoneMutationOptions(queryClient, season))
  const acresPlanted = programme.plantation.acresPlanted

  const dueSpray = dueSprayRow(programme)
  const [defaultValues] = useState<SprayDoneFormValues>(() => ({
    ...EMPTY_SPRAY_DONE_FORM,
    sprayDate: defaultDate(season),
    chemical:
      dueSpray && dueSpray.work !== 'None' ? dueSpray.work : EMPTY_SPRAY_DONE_FORM.chemical,
    acresSprayed: String(acresPlanted),
  }))

  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: sprayDoneFormSchema(season, acresPlanted) },
    onSubmit: async ({ value }) => {
      try {
        await save.mutateAsync({
          farmingSeasonId: season.id,
          programmeId: programme.id,
          sprayDate: value.sprayDate,
          chemical: value.chemical,
          dosePerAcre: value.dosePerAcre,
          secondChemical: value.secondChemical === 'None' ? null : value.secondChemical,
          secondDosePerAcre:
            value.secondChemical === 'None' || value.secondDosePerAcre === ''
              ? null
              : value.secondDosePerAcre,
          waterPerAcre: value.waterPerAcre,
          sticker: value.sticker === 'None' ? null : value.sticker,
          acresSprayed: Number(value.acresSprayed),
          lateBlightSeen: value.lateBlightSeen,
          mediaUrls: value.mediaUrls,
        })
        onDone()
      } catch {
        // Shown above the footer from `save.error`.
      }
    },
  })

  const chemicalOptions = SPRAY_CHEMICALS.filter((name) => name !== 'None').map((name) => ({
    value: name,
    label: name,
  }))
  const secondChemicalOptions = SPRAY_CHEMICALS.map((name) => ({ value: name, label: name }))
  const stickerOptions = SPRAY_STICKERS.map((name) => ({ value: name, label: name }))
  const blightOptions = Object.entries(LATE_BLIGHT_LABELS).map(([value, label]) => ({
    value,
    label,
  }))

  return (
    <form
      noValidate
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <SheetHeader className="border-b pr-12">
        <SheetTitle>Spray done</SheetTitle>
        <SheetDescription>
          Field officer records the spray on {programme.plantation.field.farmer.name},{' '}
          {programme.plantation.field.name}.
        </SheetDescription>
      </SheetHeader>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-muted/30 p-4">
        <FormSection
          icon={SprayCan}
          title="Spray"
          description="Chemicals, water, acres and late blight seen on this round"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <form.AppField name="sprayDate">
              {(field) => (
                <field.DateField label="Spray date" min={season.startDate} max={season.endDate} />
              )}
            </form.AppField>
            <form.AppField name="chemical">
              {(field) => <field.SelectField label="Chemical" options={chemicalOptions} />}
            </form.AppField>
            <form.AppField name="dosePerAcre">
              {(field) => <field.TextField label="Dose per acre" placeholder="800 g" />}
            </form.AppField>
            <form.AppField name="secondChemical">
              {(field) => (
                <field.SelectField label="2nd chemical" options={secondChemicalOptions} />
              )}
            </form.AppField>
            <form.Subscribe selector={(state) => state.values.secondChemical}>
              {(secondChemical) =>
                secondChemical !== 'None' ? (
                  <form.AppField name="secondDosePerAcre">
                    {(field) => <field.TextField label="2nd dose/acre" placeholder="Dose" />}
                  </form.AppField>
                ) : (
                  <FixedDetails items={[{ label: '2nd dose/acre', value: '–' }]} />
                )
              }
            </form.Subscribe>
            <form.AppField name="waterPerAcre">
              {(field) => <field.TextField label="Water per acre" placeholder="150 L" />}
            </form.AppField>
            <form.AppField name="sticker">
              {(field) => <field.SelectField label="Sticker" options={stickerOptions} />}
            </form.AppField>
            <form.AppField name="acresSprayed">
              {(field) => (
                <field.TextField
                  label="Acres sprayed"
                  inputMode="decimal"
                  className="tabular-nums"
                  description={`${formatDecimal(acresPlanted)} acres planted`}
                />
              )}
            </form.AppField>
            <form.AppField name="lateBlightSeen">
              {(field) => <field.SelectField label="Late blight seen" options={blightOptions} />}
            </form.AppField>
          </div>
          <form.Field name="mediaUrls">
            {(field) => (
              <SprayPhotos
                id="spray-done-photos"
                urls={field.state.value}
                required
                error={
                  field.state.meta.isTouched
                    ? field.state.meta.errors[0]?.message
                    : undefined
                }
                onChange={field.handleChange}
              />
            )}
          </form.Field>
          <FixedDetails
            items={[
              { label: 'Next work due', value: nextWorkDueLabel(programme) },
              {
                label: 'Entry date, user',
                value: `${entryLabel(season)} · ${session.data?.name ?? 'Signed-in user'}`,
              },
            ]}
          />
        </FormSection>
      </div>

      {save.error && (
        <div className="border-t p-4">
          <Alert variant="destructive">
            <CircleAlert />
            <AlertTitle>Could not save</AlertTitle>
            <AlertDescription>{save.error.message}</AlertDescription>
          </Alert>
        </div>
      )}

      <SheetFooter className="mt-0 flex-col-reverse border-t sm:flex-row sm:justify-end">
        <SheetClose render={<Button variant="outline" type="button" />}>Cancel</SheetClose>
        <form.AppForm>
          <form.SubmitButton pendingLabel="Saving…">Save</form.SubmitButton>
        </form.AppForm>
      </SheetFooter>
    </form>
  )
}
