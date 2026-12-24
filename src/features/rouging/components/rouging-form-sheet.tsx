import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bug, CalendarDays, CircleAlert } from 'lucide-react'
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
import { fieldPlantationsQueryOptions } from '@/features/plantations/api/plantations.queries'
import type { FieldPlantation } from '@/features/plantations/api/types'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { formatDecimal } from '@/lib/format'
import {
  createFieldRougingMutationOptions,
  updateFieldRougingMutationOptions,
} from '../api/rougings.mutations'
import type { FieldRouging, UpdateFieldRougingBody } from '../api/types'
import {
  EMPTY_ROUGING_FORM,
  optionalCount,
  rougingFormSchema,
  type RougingFormValues,
} from '../schemas'
import { RougingPhotos } from './rouging-photos'

export type RougingFormTarget = { mode: 'create' } | { mode: 'edit'; rouging: FieldRouging }

type RougingFormSheetProps = {
  /** `null` while closed. */
  target: RougingFormTarget | null
  season: Season
  onClose: () => void
}

export function RougingFormSheet({ target, season, onClose }: RougingFormSheetProps) {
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
        {target && <RougingForm target={target} season={season} onDone={onClose} />}
      </SheetContent>
    </Sheet>
  )
}

function defaultStartDate({ startDate, endDate }: Season) {
  const today = localDayKey(new Date().toISOString())
  return today >= startDate && today <= endDate ? today : ''
}

function countFromForm(value: number | null) {
  return value === null ? '' : String(value)
}

function changesTo(rouging: FieldRouging, values: RougingFormValues): UpdateFieldRougingBody {
  const remarks = values.remarks.trim() === '' ? null : values.remarks.trim()
  const virusInfectedPlantsRemoved = optionalCount(values.virusInfectedPlantsRemoved)
  const offVarietyPlantsRemoved = optionalCount(values.offVarietyPlantsRemoved)
  return {
    ...(values.startDate !== rouging.startDate && { startDate: values.startDate }),
    ...(values.endDate !== rouging.endDate && { endDate: values.endDate }),
    ...(virusInfectedPlantsRemoved !== rouging.virusInfectedPlantsRemoved && {
      virusInfectedPlantsRemoved,
    }),
    ...(offVarietyPlantsRemoved !== rouging.offVarietyPlantsRemoved && { offVarietyPlantsRemoved }),
    ...(remarks !== rouging.remarks && { remarks }),
    ...(values.mediaUrls.join() !== rouging.mediaUrls.join() && { mediaUrls: values.mediaUrls }),
  }
}

function plantationHint(plantation: FieldPlantation | FieldRouging['plantation']) {
  return `${plantation.variety.name} · ${plantation.seedSize.name}`
}

function RougingForm({
  target,
  season,
  onDone,
}: {
  target: RougingFormTarget
  season: Season
  onDone: () => void
}) {
  const editing = target.mode === 'edit' ? target.rouging : null
  const queryClient = useQueryClient()
  const plantations = useQuery(fieldPlantationsQueryOptions(season))
  const create = useMutation(createFieldRougingMutationOptions(queryClient, season))
  const update = useMutation(updateFieldRougingMutationOptions(queryClient, season))
  const saveError = create.error ?? update.error

  const [defaultValues] = useState<RougingFormValues>(() =>
    target.mode === 'edit'
      ? {
          plantationId: target.rouging.plantation.id,
          startDate: target.rouging.startDate,
          endDate: target.rouging.endDate,
          virusInfectedPlantsRemoved: countFromForm(target.rouging.virusInfectedPlantsRemoved),
          offVarietyPlantsRemoved: countFromForm(target.rouging.offVarietyPlantsRemoved),
          remarks: target.rouging.remarks ?? '',
          mediaUrls: target.rouging.mediaUrls,
        }
      : { ...EMPTY_ROUGING_FORM, startDate: defaultStartDate(season), endDate: defaultStartDate(season) },
  )

  const form = useAppForm({
    defaultValues,
    validators: {
      onSubmit: rougingFormSchema(season, plantations.data ?? [], editing),
    },
    onSubmit: async ({ value }) => {
      const remarks = value.remarks.trim() === '' ? null : value.remarks.trim()
      try {
        if (editing) {
          const changes = changesTo(editing, value)
          if (Object.keys(changes).length > 0) {
            await update.mutateAsync({ rouging: editing, changes })
          }
        } else {
          await create.mutateAsync({
            farmingSeasonId: season.id,
            plantationId: value.plantationId,
            startDate: value.startDate,
            endDate: value.endDate,
            virusInfectedPlantsRemoved: optionalCount(value.virusInfectedPlantsRemoved),
            offVarietyPlantsRemoved: optionalCount(value.offVarietyPlantsRemoved),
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

  const plantationRows = plantations.data ?? []
  const loadError = plantations.error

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
        <SheetTitle>{editing ? 'Edit rouging' : 'Add rouging'}</SheetTitle>
        <SheetDescription>
          {editing
            ? `Correct the rouging on ${editing.plantation.field.name} for season ${season.name}.`
            : `Pick a plantation, then record the rouging for season ${season.name}.`}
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

        <form.Subscribe selector={(state) => state.values.plantationId}>
          {(plantationId) => {
            const selected =
              plantationRows.find((plantation) => plantation.id === plantationId) ??
              (editing && editing.plantation.id === plantationId ? editing.plantation : null)
            const plantationOptions = plantationRows.map((plantation) => ({
              value: plantation.id,
              label: `${plantation.field.farmer.name} · ${plantation.field.name} · ${plantation.variety.name} · ${plantation.seedSize.name}`,
              hint: `${formatDecimal(plantation.acresPlanted)} acres · ${plantation.field.assignedOfficer.name}`,
            }))

            return (
              <>
                {editing ? (
                  <FormSection
                    icon={Bug}
                    title="Plantation"
                    description="The plantation of a rouging cannot be changed"
                  >
                    <FixedDetails
                      items={[
                        {
                          label: 'Farmer',
                          value: editing.plantation.field.farmer.name,
                          hint: `${editing.plantation.field.farmer.accountNumber} · ${editing.plantation.field.farmer.station.name}`,
                        },
                        {
                          label: 'Field',
                          value: editing.plantation.field.name,
                          hint: `${formatDecimal(editing.plantation.field.acres)} acres · ${editing.plantation.field.assignedOfficer.name}`,
                        },
                        {
                          label: 'Sowing',
                          value: plantationHint(editing.plantation),
                        },
                      ]}
                    />
                  </FormSection>
                ) : (
                  <FormSection
                    icon={Bug}
                    title="Plantation"
                    description="Choose the sowing this rouging belongs to"
                  >
                    <form.AppField name="plantationId">
                      {() => (
                        <ComboboxField
                          label="Plantation"
                          options={plantationOptions}
                          placeholder={
                            plantations.isPending ? 'Loading plantations…' : 'Search plantations'
                          }
                          emptyMessage={
                            plantationOptions.length > 0
                              ? 'No plantations match.'
                              : `No plantations in season ${season.name} yet.`
                          }
                          disabled={plantations.isPending}
                        />
                      )}
                    </form.AppField>
                    {selected && (
                      <FixedDetails
                        items={[
                          {
                            label: 'Farmer',
                            value: selected.field.farmer.name,
                            hint: `${selected.field.farmer.accountNumber} · ${selected.field.farmer.station.name}`,
                          },
                          {
                            label: 'Field',
                            value: selected.field.name,
                            hint: `${formatDecimal(selected.field.acres)} acres · ${selected.field.assignedOfficer.name}`,
                          },
                          {
                            label: 'Sowing',
                            value: plantationHint(selected),
                          },
                        ]}
                      />
                    )}
                  </FormSection>
                )}

                {selected && <RougingDetailsFields form={form} season={season} />}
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
            {editing ? 'Save changes' : 'Add rouging'}
          </form.SubmitButton>
        </form.AppForm>
      </SheetFooter>
    </form>
  )
}

const RougingDetailsFields = withForm({
  defaultValues: EMPTY_ROUGING_FORM,
  props: {
    season: null as unknown as Season,
  },
  render: function RougingDetailsFields({ form, season }) {
    return (
      <FormSection
        icon={CalendarDays}
        title="Rouging"
        description="Dates and the plants removed. Counts are optional."
      >
        <div className="grid gap-4 sm:grid-cols-2">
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
          <form.AppField name="virusInfectedPlantsRemoved">
            {(field) => (
              <field.TextField
                label="Virus infected removed"
                inputMode="decimal"
                autoComplete="off"
                placeholder="12"
                className="tabular-nums"
                description="Optional."
              />
            )}
          </form.AppField>
          <form.AppField name="offVarietyPlantsRemoved">
            {(field) => (
              <field.TextField
                label="Off-variety removed"
                inputMode="decimal"
                autoComplete="off"
                placeholder="4"
                className="tabular-nums"
                description="Optional."
              />
            )}
          </form.AppField>
        </div>
        <form.Field name="remarks">
          {(field) => (
            <div className="flex flex-col gap-2">
              <label htmlFor="rouging-remarks" className="text-sm font-medium">
                Remarks
              </label>
              <Textarea
                id="rouging-remarks"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
                placeholder="Optional notes about this rouging"
              />
            </div>
          )}
        </form.Field>
        <form.Field name="mediaUrls">
          {(field) => <RougingPhotos urls={field.state.value} onChange={field.handleChange} />}
        </form.Field>
      </FormSection>
    )
  },
})
