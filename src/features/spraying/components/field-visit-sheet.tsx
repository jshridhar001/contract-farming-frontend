import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { CircleAlert, ClipboardCheck } from 'lucide-react'
import { useAppForm } from '@/components/form/form-hook'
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
import type { Season } from '@/features/seasons/api/seasons.queries'
import { recordSprayVisitMutationOptions } from '../api/sprays.mutations'
import type { SprayProgramme } from '../api/types'
import { LATE_BLIGHT_LABELS } from '../lib/schedule'
import {
  EMPTY_SPRAY_VISIT_FORM,
  sprayVisitFormSchema,
  type SprayVisitFormValues,
} from '../schemas'
import { SprayPhotos } from './spray-photos'

type FieldVisitSheetProps = {
  open: boolean
  programme: SprayProgramme
  season: Season
  onClose: () => void
}

function defaultDate({ startDate, endDate }: Season) {
  const today = localDayKey(new Date().toISOString())
  return today >= startDate && today <= endDate ? today : ''
}

const AFTER_SPRAY_OPTIONS = [
  { value: 'CONTROLLED', label: 'Controlled' },
  { value: 'NOT_CONTROLLED', label: 'Not controlled' },
]

export function FieldVisitSheet({ open, programme, season, onClose }: FieldVisitSheetProps) {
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
        {open && <FieldVisitForm programme={programme} season={season} onDone={onClose} />}
      </SheetContent>
    </Sheet>
  )
}

function FieldVisitForm({
  programme,
  season,
  onDone,
}: {
  programme: SprayProgramme
  season: Season
  onDone: () => void
}) {
  const queryClient = useQueryClient()
  const save = useMutation(recordSprayVisitMutationOptions(queryClient, season))

  const [defaultValues] = useState<SprayVisitFormValues>(() => ({
    ...EMPTY_SPRAY_VISIT_FORM,
    visitDate: defaultDate(season),
  }))

  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: sprayVisitFormSchema(season) },
    onSubmit: async ({ value }) => {
      try {
        await save.mutateAsync({
          farmingSeasonId: season.id,
          programmeId: programme.id,
          visitDate: value.visitDate,
          lateBlightSeen: value.lateBlightSeen,
          afterSpray: value.afterSpray,
          mediaUrls: value.mediaUrls,
        })
        onDone()
      } catch {
        // Shown above the footer from `save.error`.
      }
    },
  })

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
        <SheetTitle>Field visit for late blight</SheetTitle>
        <SheetDescription>
          Field officer checks {programme.plantation.field.name} after the last spray.
        </SheetDescription>
      </SheetHeader>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-muted/30 p-4">
        <FormSection
          icon={ClipboardCheck}
          title="Late blight visit"
          description="Late blight seen list: No, Few plants, Patches, Whole field. After spray: Controlled (old spots dry, no new spots), Not controlled."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <form.AppField name="visitDate">
              {(field) => (
                <field.DateField label="Visit date" min={season.startDate} max={season.endDate} />
              )}
            </form.AppField>
            <form.Field name="mediaUrls">
              {(field) => (
                <SprayPhotos
                  id="spray-visit-photos"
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
            <form.AppField name="lateBlightSeen">
              {(field) => <field.SelectField label="Late blight seen" options={blightOptions} />}
            </form.AppField>
            <form.AppField name="afterSpray">
              {(field) => <field.SelectField label="After spray" options={AFTER_SPRAY_OPTIONS} />}
            </form.AppField>
          </div>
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
