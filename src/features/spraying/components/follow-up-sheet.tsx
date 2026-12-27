import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CircleAlert, Phone } from 'lucide-react'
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
import { formatDate } from '@/lib/format'
import { recordFollowUpMutationOptions } from '../api/sprays.mutations'
import type { SprayProgramme } from '../api/types'
import {
  EMPTY_FOLLOW_UP_FORM,
  followUpFormSchema,
  type FollowUpFormValues,
} from '../schemas'

type FollowUpSheetProps = {
  open: boolean
  programme: SprayProgramme
  season: Season
  onClose: () => void
  onSprayDone: () => void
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

const RESULT_OPTIONS = [
  { value: 'WILL_SPRAY', label: 'Will spray' },
  { value: 'DONE', label: 'Done' },
  { value: 'NOT_DONE', label: 'Not done' },
]

const REASON_OPTIONS = [
  { value: 'RAIN', label: 'Rain' },
  { value: 'NO_CHEMICAL', label: 'No chemical' },
  { value: 'NO_LABOUR', label: 'No labour' },
  { value: 'FARMER_REFUSED', label: 'Farmer refused' },
  { value: 'OTHER', label: 'Other' },
]

const CONTACT_OPTIONS = [
  { value: 'CALL', label: 'Call' },
  { value: 'VISIT', label: 'Visit' },
]

export function FollowUpSheet({
  open,
  programme,
  season,
  onClose,
  onSprayDone,
}: FollowUpSheetProps) {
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
        {open && (
          <FollowUpForm
            programme={programme}
            season={season}
            onDone={onClose}
            onSprayDone={onSprayDone}
          />
        )}
      </SheetContent>
    </Sheet>
  )
}

function FollowUpForm({
  programme,
  season,
  onDone,
  onSprayDone,
}: {
  programme: SprayProgramme
  season: Season
  onDone: () => void
  onSprayDone: () => void
}) {
  const queryClient = useQueryClient()
  const session = useQuery(sessionQueryOptions())
  const save = useMutation(recordFollowUpMutationOptions(queryClient, season))

  const [defaultValues] = useState<FollowUpFormValues>(() => ({
    ...EMPTY_FOLLOW_UP_FORM,
    contactDate: defaultDate(season),
    newSprayDate: defaultDate(season),
  }))

  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: followUpFormSchema(season) },
    onSubmit: async ({ value }) => {
      try {
        await save.mutateAsync({
          farmingSeasonId: season.id,
          programmeId: programme.id,
          contactDate: value.contactDate,
          contactKind: value.contactKind,
          result: value.result,
          reason: value.result === 'NOT_DONE' && value.reason !== '' ? value.reason : null,
          newSprayDate: value.result === 'NOT_DONE' ? value.newSprayDate : null,
        })
        if (value.result === 'DONE') {
          onSprayDone()
          return
        }
        onDone()
      } catch {
        // Shown above the footer from `save.error`.
      }
    },
  })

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
        <SheetTitle>Follow-up</SheetTitle>
        <SheetDescription>
          Call or visit {programme.plantation.field.farmer.name} about the next spray on{' '}
          {programme.plantation.field.name}.
        </SheetDescription>
      </SheetHeader>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-muted/30 p-4">
        <FormSection
          icon={Phone}
          title="Follow-up"
          description="Result list: Will spray, Done, Not done. If the result is Done, open the Spray done form."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <form.AppField name="contactDate">
              {(field) => (
                <field.DateField
                  label="Contact date"
                  min={season.startDate}
                  max={season.endDate}
                />
              )}
            </form.AppField>
            <form.AppField name="contactKind">
              {(field) => <field.SelectField label="Call or visit" options={CONTACT_OPTIONS} />}
            </form.AppField>
            <form.AppField name="result">
              {(field) => <field.SelectField label="Result" options={RESULT_OPTIONS} />}
            </form.AppField>
            <form.Subscribe selector={(state) => state.values.result}>
              {(result) =>
                result === 'NOT_DONE' ? (
                  <>
                    <form.AppField name="reason">
                      {(field) => <field.SelectField label="Reason" options={REASON_OPTIONS} />}
                    </form.AppField>
                    <form.AppField name="newSprayDate">
                      {(field) => (
                        <field.DateField
                          label="New spray date"
                          min={season.startDate}
                          max={season.endDate}
                        />
                      )}
                    </form.AppField>
                  </>
                ) : null
              }
            </form.Subscribe>
          </div>
          <p className="text-xs text-muted-foreground">
            Reason list: Rain, No chemical, No labour, Farmer refused, Other.
          </p>
          <FixedDetails
            items={[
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
