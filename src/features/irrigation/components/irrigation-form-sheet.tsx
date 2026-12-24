import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CalendarDays, CircleAlert, LandPlot } from 'lucide-react'
import { useAppForm, withForm } from '@/components/form/form-hook'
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
import { Textarea } from '@/components/ui/textarea'
import { ComboboxField } from '@/features/farmers/components/combobox-field'
import { FormSection } from '@/features/farmers/components/farmer-form-section'
import { localDayKey } from '@/features/farmers/components/farmer-table/labels'
import { farmerFieldsQueryOptions } from '@/features/fields/api/fields.queries'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { formatDecimal } from '@/lib/format'
import { nextIrrigationCycle } from '../api/mock-data'
import {
  createFieldIrrigationMutationOptions,
  updateFieldIrrigationMutationOptions,
} from '../api/irrigations.mutations'
import { fieldIrrigationsQueryOptions } from '../api/irrigations.queries'
import type { FieldIrrigation, UpdateFieldIrrigationBody } from '../api/types'
import {
  EMPTY_IRRIGATION_FORM,
  irrigationFormSchema,
  type IrrigationFormValues,
} from '../schemas'
import { IrrigationPhotos } from './irrigation-photos'

export type IrrigationFormTarget =
  | { mode: 'create' }
  | { mode: 'edit'; irrigation: FieldIrrigation }

type IrrigationFormSheetProps = {
  /** `null` while closed. */
  target: IrrigationFormTarget | null
  season: Season
  onClose: () => void
}

export function IrrigationFormSheet({ target, season, onClose }: IrrigationFormSheetProps) {
  return (
    <Sheet
      open={target !== null}
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      <SheetContent
        side="right"
        className="gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-xl"
      >
        {target && <IrrigationForm target={target} season={season} onDone={onClose} />}
      </SheetContent>
    </Sheet>
  )
}

function defaultStartDate({ startDate, endDate }: Season) {
  const today = localDayKey(new Date().toISOString())
  return today >= startDate && today <= endDate ? today : ''
}

function changesTo(
  irrigation: FieldIrrigation,
  values: IrrigationFormValues,
): UpdateFieldIrrigationBody {
  const remarks = values.remarks.trim() === '' ? null : values.remarks.trim()
  const cycleNumber = Number(values.cycleNumber)
  return {
    ...(cycleNumber !== irrigation.cycleNumber && { cycleNumber }),
    ...(values.startDate !== irrigation.startDate && { startDate: values.startDate }),
    ...(values.endDate !== irrigation.endDate && { endDate: values.endDate }),
    ...(remarks !== irrigation.remarks && { remarks }),
    ...(values.mediaUrls.join() !== irrigation.mediaUrls.join() && { mediaUrls: values.mediaUrls }),
  }
}

function IrrigationForm({
  target,
  season,
  onDone,
}: {
  target: IrrigationFormTarget
  season: Season
  onDone: () => void
}) {
  const editing = target.mode === 'edit' ? target.irrigation : null
  const queryClient = useQueryClient()
  const fields = useQuery(farmerFieldsQueryOptions(season))
  const irrigations = useQuery(fieldIrrigationsQueryOptions(season))
  const create = useMutation(createFieldIrrigationMutationOptions(queryClient, season))
  const update = useMutation(updateFieldIrrigationMutationOptions(queryClient, season))
  const saveError = create.error ?? update.error

  const [defaultValues] = useState<IrrigationFormValues>(() =>
    target.mode === 'edit'
      ? {
          fieldId: target.irrigation.field.id,
          cycleNumber: String(target.irrigation.cycleNumber),
          startDate: target.irrigation.startDate,
          endDate: target.irrigation.endDate,
          remarks: target.irrigation.remarks ?? '',
          mediaUrls: target.irrigation.mediaUrls,
        }
      : { ...EMPTY_IRRIGATION_FORM, startDate: defaultStartDate(season), endDate: defaultStartDate(season) },
  )

  const form = useAppForm({
    defaultValues,
    validators: {
      onSubmit: irrigationFormSchema(
        season,
        fields.data ?? [],
        irrigations.data ?? [],
        editing,
      ),
    },
    onSubmit: async ({ value }) => {
      const remarks = value.remarks.trim() === '' ? null : value.remarks.trim()
      try {
        if (editing) {
          const changes = changesTo(editing, value)
          if (Object.keys(changes).length > 0) {
            await update.mutateAsync({ irrigation: editing, changes })
          }
        } else {
          await create.mutateAsync({
            farmingSeasonId: season.id,
            fieldId: value.fieldId,
            cycleNumber: Number(value.cycleNumber),
            startDate: value.startDate,
            endDate: value.endDate,
            remarks,
            mediaUrls: value.mediaUrls,
          })
        }
        onDone()
      } catch {
        // Shown above the footer from `saveError`; the form keeps what was typed.
      }
    },
  })

  const fieldRows = fields.data ?? []
  const irrigationRows = irrigations.data ?? []
  const loadError = fields.error ?? irrigations.error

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
        <SheetTitle>{editing ? 'Edit irrigation' : 'Add irrigation'}</SheetTitle>
        <SheetDescription>
          {editing
            ? `Correct cycle ${editing.cycleNumber} on ${editing.field.name} for season ${season.name}.`
            : `Pick a field, then record the watering cycle for season ${season.name}.`}
        </SheetDescription>
      </SheetHeader>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-muted/30 p-4">
        {loadError && (
          <Alert variant="destructive">
            <CircleAlert />
            <AlertTitle>Could not load the form's choices</AlertTitle>
            <AlertDescription>{loadError.message}</AlertDescription>
          </Alert>
        )}

        <form.Subscribe selector={(state) => state.values.fieldId}>
          {(fieldId) => {
            const selected =
              fieldRows.find((field) => field.id === fieldId) ??
              (editing && editing.field.id === fieldId
                ? {
                    id: editing.field.id,
                    name: editing.field.name,
                    acres: editing.field.acres,
                    farmer: editing.field.farmer,
                    assignedOfficer: editing.field.assignedOfficer,
                  }
                : null)
            const fieldOptions = fieldRows.map((field) => ({
              value: field.id,
              label: `${field.farmer.name} · ${field.name}`,
              hint: `${formatDecimal(field.acres)} acres · ${field.assignedOfficer.name}`,
            }))

            return (
              <>
                {editing ? (
                  <FormSection
                    icon={LandPlot}
                    title="Field"
                    description="The field of an irrigation cannot be changed"
                  >
                    <FixedDetails
                      items={[
                        {
                          label: 'Farmer',
                          value: editing.field.farmer.name,
                          hint: `${editing.field.farmer.accountNumber} · ${editing.field.farmer.station.name}`,
                        },
                        {
                          label: 'Field',
                          value: editing.field.name,
                          hint: `${formatDecimal(editing.field.acres)} acres · ${editing.field.assignedOfficer.name}`,
                        },
                      ]}
                    />
                  </FormSection>
                ) : (
                  <FormSection
                    icon={LandPlot}
                    title="Field"
                    description="Choose the parcel this watering belongs to"
                  >
                    <form.AppField
                      name="fieldId"
                      listeners={{
                        onChange: ({ value }) => {
                          form.setFieldValue(
                            'cycleNumber',
                            value ? String(nextIrrigationCycle(irrigationRows, value)) : '',
                          )
                        },
                      }}
                    >
                      {() => (
                        <ComboboxField
                          label="Field"
                          options={fieldOptions}
                          placeholder={fields.isPending ? 'Loading fields…' : 'Search fields'}
                          emptyMessage={
                            fieldOptions.length > 0
                              ? 'No fields match.'
                              : `No fields in season ${season.name} yet.`
                          }
                          disabled={fields.isPending}
                        />
                      )}
                    </form.AppField>
                    {selected && (
                      <FixedDetails
                        items={[
                          {
                            label: 'Farmer',
                            value: selected.farmer.name,
                            hint: `${selected.farmer.accountNumber} · ${selected.farmer.station.name}`,
                          },
                          {
                            label: 'Field',
                            value: selected.name,
                            hint: `${formatDecimal(selected.acres)} acres · ${selected.assignedOfficer.name}`,
                          },
                        ]}
                      />
                    )}
                  </FormSection>
                )}

                {selected && (
                  <IrrigationDetailsFields form={form} season={season} />
                )}
              </>
            )
          }}
        </form.Subscribe>
      </div>

      {saveError && (
        <div className="border-t p-4">
          <Alert variant="destructive">
            <CircleAlert />
            <AlertTitle>Could not save</AlertTitle>
            <AlertDescription>{saveError.message}</AlertDescription>
          </Alert>
        </div>
      )}

      <SheetFooter className="mt-0 flex-col-reverse border-t sm:flex-row sm:justify-end">
        <SheetClose render={<Button variant="outline" type="button" />}>Cancel</SheetClose>
        <form.AppForm>
          <form.SubmitButton pendingLabel="Saving…">
            {editing ? 'Save changes' : 'Add irrigation'}
          </form.SubmitButton>
        </form.AppForm>
      </SheetFooter>
    </form>
  )
}

const IrrigationDetailsFields = withForm({
  defaultValues: EMPTY_IRRIGATION_FORM,
  props: {
    season: null as unknown as Season,
  },
  render: function IrrigationDetailsFields({ form, season }) {
    return (
      <FormSection
        icon={CalendarDays}
        title="Watering"
        description="Cycle number and the dates this irrigation ran"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <form.AppField name="cycleNumber">
            {(field) => (
              <field.TextField
                label="Cycle"
                inputMode="numeric"
                autoComplete="off"
                placeholder="1"
                className="tabular-nums"
              />
            )}
          </form.AppField>
          <div />
          <form.AppField name="startDate">
            {(field) => (
              <field.DateField
                label="Start date"
                min={season.startDate}
                max={season.endDate}
              />
            )}
          </form.AppField>
          <form.AppField name="endDate">
            {(field) => (
              <field.DateField
                label="End date"
                min={season.startDate}
                max={season.endDate}
              />
            )}
          </form.AppField>
        </div>
        <form.Field name="remarks">
          {(field) => (
            <div className="flex flex-col gap-2">
              <label htmlFor="irrigation-remarks" className="text-sm font-medium">
                Remarks
              </label>
              <Textarea
                id="irrigation-remarks"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
                placeholder="Optional notes about this watering"
              />
            </div>
          )}
        </form.Field>
        <form.Field name="mediaUrls">
          {(field) => (
            <IrrigationPhotos urls={field.state.value} onChange={field.handleChange} />
          )}
        </form.Field>
      </FormSection>
    )
  },
})
