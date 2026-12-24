import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CircleAlert, LandPlot, UserCheck, UserRound } from 'lucide-react'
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
import { ComboboxField } from '@/features/farmers/components/combobox-field'
import { FormSection } from '@/features/farmers/components/farmer-form-section'
import type { Season } from '@/features/seasons/api/seasons.queries'
import {
  createFarmerFieldMutationOptions,
  updateFarmerFieldMutationOptions,
} from '../api/fields.mutations'
import {
  farmerFieldsQueryOptions,
  fieldFarmersQueryOptions,
  fieldOfficersQueryOptions,
} from '../api/fields.queries'
import type { FarmerField, UpdateFarmerFieldBody } from '../api/types'
import { EMPTY_FIELD_FORM, fieldFormSchema, type FieldFormValues } from '../schemas'
import { FieldBoundaryUpload } from './field-boundary-upload'

export type FieldFormTarget = { mode: 'create' } | { mode: 'edit'; field: FarmerField }

type FieldFormSheetProps = {
  /** `null` while closed. */
  target: FieldFormTarget | null
  season: Season
  onClose: () => void
}

export function FieldFormSheet({ target, season, onClose }: FieldFormSheetProps) {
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
        {target && <FieldForm target={target} season={season} onDone={onClose} />}
      </SheetContent>
    </Sheet>
  )
}

function changesTo(field: FarmerField, value: FieldFormValues): UpdateFarmerFieldBody {
  const acres = Number(value.acres)
  const geoLocation = value.geoLocation.trim() === '' ? null : value.geoLocation.trim()
  return {
    ...(value.name.trim() !== field.name && { name: value.name.trim() }),
    ...(geoLocation !== field.geoLocation && { geoLocation }),
    ...(acres !== field.acres && { acres }),
    ...(value.assignedOfficerId !== field.assignedOfficer.id && {
      assignedOfficerId: value.assignedOfficerId,
    }),
  }
}

function FieldForm({
  target,
  season,
  onDone,
}: {
  target: FieldFormTarget
  season: Season
  onDone: () => void
}) {
  const editing = target.mode === 'edit' ? target.field : null
  const queryClient = useQueryClient()
  const fields = useQuery(farmerFieldsQueryOptions(season))
  const farmers = useQuery(fieldFarmersQueryOptions(season))
  const officers = useQuery(fieldOfficersQueryOptions())
  const create = useMutation(createFarmerFieldMutationOptions(queryClient, season))
  const update = useMutation(updateFarmerFieldMutationOptions(queryClient, season))
  const saveError = create.error ?? update.error

  const [defaultValues] = useState<FieldFormValues>(() =>
    target.mode === 'edit'
      ? {
          farmerId: target.field.farmer.id,
          name: target.field.name,
          acres: String(target.field.acres),
          geoLocation: target.field.geoLocation ?? '',
          assignedOfficerId: target.field.assignedOfficer.id,
        }
      : EMPTY_FIELD_FORM,
  )

  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: fieldFormSchema(fields.data ?? [], editing) },
    onSubmit: async ({ value }) => {
      const geoLocation = value.geoLocation.trim() === '' ? null : value.geoLocation.trim()
      try {
        if (editing) {
          const changes = changesTo(editing, value)
          if (Object.keys(changes).length > 0) {
            await update.mutateAsync({ field: editing, changes })
          }
        } else {
          await create.mutateAsync({
            farmingSeasonId: season.id,
            farmerId: value.farmerId,
            name: value.name.trim(),
            geoLocation,
            acres: Number(value.acres),
            assignedOfficerId: value.assignedOfficerId,
          })
        }
        onDone()
      } catch {
        // Shown above the footer from `saveError`; the form keeps what was typed.
      }
    },
  })

  const farmerOptions = (farmers.data ?? []).map((farmer) => ({
    value: farmer.id,
    label: farmer.name,
    hint: `${farmer.accountNumber} · ${farmer.station.name}`,
  }))
  const officerOptions = (officers.data ?? []).map((officer) => ({
    value: officer.id,
    label: officer.name,
  }))
  const loadError = fields.error ?? farmers.error ?? officers.error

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
        <SheetTitle>{editing ? 'Edit field' : 'Add field'}</SheetTitle>
        <SheetDescription>
          {editing
            ? `Correct ${editing.farmer.name}’s ${editing.name} for season ${season.name}.`
            : `Register a farmer’s land parcel for season ${season.name}.`}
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

        {editing ? (
          <FormSection
            icon={UserRound}
            title="Farmer"
            description="The farmer of a field cannot be changed"
          >
            <FixedDetails
              items={[
                {
                  label: 'Farmer',
                  value: editing.farmer.name,
                  hint: `${editing.farmer.accountNumber} · ${editing.farmer.station.name}`,
                },
                { label: 'Village', value: editing.farmer.village.name },
              ]}
            />
          </FormSection>
        ) : (
          <FormSection
            icon={UserRound}
            title="Farmer"
            description="Only farmers contracted this season can have fields"
          >
            <form.AppField name="farmerId">
              {() => (
                <ComboboxField
                  label="Farmer"
                  options={farmerOptions}
                  placeholder={farmers.isPending ? 'Loading farmers…' : 'Search farmers'}
                  emptyMessage={
                    farmerOptions.length > 0
                      ? 'No farmers match.'
                      : `No farmers contracted for season ${season.name} yet.`
                  }
                  disabled={farmers.isPending}
                />
              )}
            </form.AppField>
          </FormSection>
        )}

        <FormSection icon={LandPlot} title="Field" description="Name, area and optional plot boundary">
          <form.AppField name="name">
            {(field) => (
              <field.TextField
                label="Field name"
                autoComplete="off"
                placeholder="Home plot"
              />
            )}
          </form.AppField>
          <form.AppField name="acres">
            {(field) => (
              <field.TextField
                label="Acres"
                inputMode="decimal"
                autoComplete="off"
                placeholder="8.50"
                className="tabular-nums"
                description="Enter acres, or upload a boundary to fill them in to two decimals."
              />
            )}
          </form.AppField>
          <form.Subscribe selector={(state) => [state.values.geoLocation, state.values.name, state.values.acres] as const}>
            {([geoLocation, fieldName, acres]) => (
              <FieldBoundaryUpload
                value={geoLocation}
                fieldName={fieldName}
                acres={acres}
                onChange={(nextGeo, surveyedAcres) => {
                  form.setFieldValue('geoLocation', nextGeo)
                  if (surveyedAcres) form.setFieldValue('acres', surveyedAcres)
                }}
              />
            )}
          </form.Subscribe>
        </FormSection>

        <FormSection
          icon={UserCheck}
          title="Officer"
          description="The field officer who will oversee this parcel"
        >
          <form.AppField name="assignedOfficerId">
            {() => (
              <ComboboxField
                label="Assigned officer"
                options={officerOptions}
                placeholder={officers.isPending ? 'Loading officers…' : 'Search officers'}
                emptyMessage={officerOptions.length > 0 ? 'No officers match.' : 'No field officers yet.'}
                disabled={officers.isPending}
              />
            )}
          </form.AppField>
        </FormSection>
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
            {editing ? 'Save changes' : 'Add field'}
          </form.SubmitButton>
        </form.AppForm>
      </SheetFooter>
    </form>
  )
}
