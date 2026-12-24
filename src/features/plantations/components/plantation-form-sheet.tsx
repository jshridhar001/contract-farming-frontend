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
import { masterListQueryOptions } from '@/features/masters/api/masters.queries'
import type { VarietySeedSize } from '@/features/masters/api/types'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { formatDecimal } from '@/lib/format'
import { withCurrent } from '@/lib/options'
import { optionsOf } from '@/features/seed-contracts/lib/filters'
import {
  createFieldPlantationMutationOptions,
  updateFieldPlantationMutationOptions,
} from '../api/plantations.mutations'
import type { FieldPlantation, UpdateFieldPlantationBody } from '../api/types'
import {
  EMPTY_PLANTATION_FORM,
  plantationFormSchema,
  type PlantationFormValues,
} from '../schemas'
import { PlantationPhotos } from './plantation-photos'

export type PlantationFormTarget =
  | { mode: 'create' }
  | { mode: 'edit'; plantation: FieldPlantation }

type PlantationFormSheetProps = {
  /** `null` while closed. */
  target: PlantationFormTarget | null
  season: Season
  onClose: () => void
}

export function PlantationFormSheet({ target, season, onClose }: PlantationFormSheetProps) {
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
        {target && <PlantationForm target={target} season={season} onDone={onClose} />}
      </SheetContent>
    </Sheet>
  )
}

function defaultStartDate({ startDate, endDate }: Season) {
  const today = localDayKey(new Date().toISOString())
  return today >= startDate && today <= endDate ? today : ''
}

function namedFromForm(
  sizes: ReadonlyArray<VarietySeedSize>,
  values: PlantationFormValues,
  editing: FieldPlantation | null,
) {
  const sizeRow = sizes.find(
    (entry) => entry.varietyId === values.varietyId && entry.seedSizeId === values.seedSizeId,
  )
  const variety =
    sizeRow?.variety ??
    sizes.find((entry) => entry.varietyId === values.varietyId)?.variety ??
    (editing?.variety.id === values.varietyId ? editing.variety : { id: values.varietyId, name: values.varietyId })
  const seedSize =
    sizeRow?.seedSize ??
    (editing?.seedSize.id === values.seedSizeId
      ? editing.seedSize
      : { id: values.seedSizeId, name: values.seedSizeId })
  return { variety, seedSize }
}

function changesTo(
  plantation: FieldPlantation,
  values: PlantationFormValues,
  variety: FieldPlantation['variety'],
  seedSize: FieldPlantation['seedSize'],
): UpdateFieldPlantationBody {
  const remarks = values.remarks.trim() === '' ? null : values.remarks.trim()
  const endDate = values.endDate === '' ? null : values.endDate
  const acresPlanted = Number(values.acresPlanted)
  const bags = Number(values.bags)
  return {
    ...(variety.id !== plantation.variety.id && { varietyId: variety.id }),
    ...(seedSize.id !== plantation.seedSize.id && { seedSizeId: seedSize.id }),
    ...(bags !== plantation.bags && { bags }),
    ...(acresPlanted !== plantation.acresPlanted && { acresPlanted }),
    ...(values.startDate !== plantation.startDate && { startDate: values.startDate }),
    ...(endDate !== plantation.endDate && { endDate }),
    ...(remarks !== plantation.remarks && { remarks }),
    ...(values.mediaUrls.join() !== plantation.mediaUrls.join() && { mediaUrls: values.mediaUrls }),
  }
}

function PlantationForm({
  target,
  season,
  onDone,
}: {
  target: PlantationFormTarget
  season: Season
  onDone: () => void
}) {
  const editing = target.mode === 'edit' ? target.plantation : null
  const queryClient = useQueryClient()
  const fields = useQuery(farmerFieldsQueryOptions(season))
  const sizes = useQuery(
    masterListQueryOptions<VarietySeedSize>('variety-seed-sizes', { farmingSeasonId: season.id }),
  )
  const create = useMutation(createFieldPlantationMutationOptions(queryClient, season))
  const update = useMutation(updateFieldPlantationMutationOptions(queryClient, season))
  const saveError = create.error ?? update.error

  const [defaultValues] = useState<PlantationFormValues>(() =>
    target.mode === 'edit'
      ? {
          fieldId: target.plantation.field.id,
          varietyId: target.plantation.variety.id,
          seedSizeId: target.plantation.seedSize.id,
          bags: String(target.plantation.bags),
          acresPlanted: String(target.plantation.acresPlanted),
          startDate: target.plantation.startDate,
          endDate: target.plantation.endDate ?? '',
          remarks: target.plantation.remarks ?? '',
          mediaUrls: target.plantation.mediaUrls,
        }
      : { ...EMPTY_PLANTATION_FORM, startDate: defaultStartDate(season) },
  )

  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: plantationFormSchema(fields.data ?? [], sizes.data ?? [], editing) },
    onSubmit: async ({ value }) => {
      const { variety, seedSize } = namedFromForm(sizes.data ?? [], value, editing)
      const remarks = value.remarks.trim() === '' ? null : value.remarks.trim()
      const endDate = value.endDate === '' ? null : value.endDate
      try {
        if (editing) {
          const changes = changesTo(editing, value, variety, seedSize)
          if (Object.keys(changes).length > 0) {
            await update.mutateAsync({ plantation: editing, changes })
          }
        } else {
          await create.mutateAsync({
            farmingSeasonId: season.id,
            fieldId: value.fieldId,
            varietyId: variety.id,
            seedSizeId: seedSize.id,
            bags: Number(value.bags),
            acresPlanted: Number(value.acresPlanted),
            startDate: value.startDate,
            endDate,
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
  const sizeRows = sizes.data ?? []
  const loadError = fields.error ?? sizes.error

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
        <SheetTitle>{editing ? 'Edit plantation' : 'Add plantation'}</SheetTitle>
        <SheetDescription>
          {editing
            ? `Correct the ${editing.variety.name} sowing on ${editing.field.name} for season ${season.name}.`
            : `Pick a field, then record the sowing for season ${season.name}.`}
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
                    description="The field of a plantation cannot be changed"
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
                    description="Choose the parcel this sowing belongs to"
                  >
                    <form.AppField name="fieldId">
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
                  <PlantationDetailsFields
                    form={form}
                    season={season}
                    fieldAcres={selected.acres}
                    sizeRows={sizeRows}
                    sizesPending={sizes.isPending}
                    editing={editing}
                  />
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
            {editing ? 'Save changes' : 'Add plantation'}
          </form.SubmitButton>
        </form.AppForm>
      </SheetFooter>
    </form>
  )
}

const PlantationDetailsFields = withForm({
  defaultValues: EMPTY_PLANTATION_FORM,
  props: {
    season: null as unknown as Season,
    fieldAcres: 0,
    sizeRows: [] as VarietySeedSize[],
    sizesPending: false,
    editing: null as FieldPlantation | null,
  },
  render: function PlantationDetailsFields({
    form,
    season,
    fieldAcres,
    sizeRows,
    sizesPending,
    editing,
  }) {
    return (
      <form.Subscribe selector={(state) => state.values.varietyId}>
        {(varietyId) => {
          const varietyOptions = withCurrent(
            optionsOf(sizeRows.filter((entry) => entry.isActive).map((entry) => entry.variety)),
            editing?.variety,
          )
          const sizeOptions = withCurrent(
            sizeRows
              .filter((entry) => entry.isActive && entry.varietyId === varietyId)
              .map((entry) => ({
                value: entry.seedSizeId,
                label: entry.seedSize.name,
              })),
            editing && editing.variety.id === varietyId ? editing.seedSize : null,
          )

          return (
            <FormSection
              icon={CalendarDays}
              title="Planting"
              description={`Variety, seed size, bags, acres planted (up to ${formatDecimal(fieldAcres)}), and dates`}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <form.AppField
                  name="varietyId"
                  listeners={{
                    onChange: () => {
                      form.setFieldValue('seedSizeId', '')
                    },
                  }}
                >
                  {(field) => (
                    <field.SelectField
                      label="Variety"
                      options={varietyOptions}
                      placeholder={sizesPending ? 'Loading varieties…' : 'Choose a variety'}
                      disabled={sizesPending}
                    />
                  )}
                </form.AppField>
                <form.AppField name="seedSizeId">
                  {(field) => (
                    <field.SelectField
                      label="Seed size"
                      options={sizeOptions}
                      placeholder={varietyId ? 'Choose a seed size' : 'Choose a variety first'}
                      disabled={!varietyId || sizesPending}
                    />
                  )}
                </form.AppField>
                <form.AppField name="bags">
                  {(field) => (
                    <field.TextField
                      label="Bags"
                      inputMode="numeric"
                      autoComplete="off"
                      placeholder="170"
                      className="tabular-nums"
                    />
                  )}
                </form.AppField>
                <form.AppField name="acresPlanted">
                  {(field) => (
                    <field.TextField
                      label="Acres planted"
                      inputMode="decimal"
                      autoComplete="off"
                      placeholder="8.50"
                      className="tabular-nums"
                      description={`Cannot exceed ${formatDecimal(fieldAcres)} acres.`}
                    />
                  )}
                </form.AppField>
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
                      description="Optional."
                    />
                  )}
                </form.AppField>
              </div>
              <form.Field name="remarks">
                {(field) => (
                  <div className="flex flex-col gap-2">
                    <label htmlFor="remarks" className="text-sm font-medium">
                      Remarks
                    </label>
                    <Textarea
                      id="remarks"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) => field.handleChange(event.target.value)}
                      placeholder="Optional notes about this sowing"
                    />
                  </div>
                )}
              </form.Field>
              <form.Field name="mediaUrls">
                {(field) => (
                  <PlantationPhotos urls={field.state.value} onChange={field.handleChange} />
                )}
              </form.Field>
            </FormSection>
          )
        }}
      </form.Subscribe>
    )
  },
})
