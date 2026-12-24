import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CircleAlert, Package, TriangleAlert, Warehouse } from 'lucide-react'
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
import {
  masterListQueryOptions,
  masterOptionsQueryOptions,
} from '@/features/masters/api/masters.queries'
import type { VarietySeedSize } from '@/features/masters/api/types'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { optionsOf } from '@/features/seed-contracts/lib/filters'
import { withCurrent } from '@/lib/options'
import {
  createFacilityStockMutationOptions,
  updateFacilityStockMutationOptions,
} from '../api/cold-storage.mutations'
import { facilityStockQueryOptions } from '../api/cold-storage.queries'
import type { FacilityStock, UpdateFacilityStockBody } from '../api/types'
import { stockFormSchema, type StockFormValues } from '../schemas'

const DEFAULT_VALUES: StockFormValues = {
  facilityId: '',
  varietyId: '',
  seedSizeId: '',
  generationId: '',
  initialBags: '',
}

/** The parts of a stock line that its gate passes take over from it. */
const isOtherSeed = (stock: FacilityStock, value: StockFormValues) =>
  value.facilityId !== stock.facility.id ||
  value.varietyId !== stock.variety.id ||
  value.seedSizeId !== stock.seedSize.id ||
  value.generationId !== stock.generation.id

function changesTo(stock: FacilityStock, value: StockFormValues): UpdateFacilityStockBody {
  const initialBags = Number(value.initialBags)
  return {
    ...(value.facilityId !== stock.facility.id && { facilityId: value.facilityId }),
    ...(value.varietyId !== stock.variety.id && { varietyId: value.varietyId }),
    ...(value.seedSizeId !== stock.seedSize.id && { seedSizeId: value.seedSizeId }),
    ...(value.generationId !== stock.generation.id && { generationId: value.generationId }),
    ...(initialBags !== stock.initialBags && { initialBags }),
  }
}

export type StockFormTarget = { mode: 'create' } | { mode: 'edit'; stock: FacilityStock }

type StockFormSheetProps = {
  /** `null` while closed. */
  target: StockFormTarget | null
  season: Season
  onClose: () => void
}

export function StockFormSheet({ target, season, onClose }: StockFormSheetProps) {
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
        {target && <StockForm target={target} season={season} onDone={onClose} />}
      </SheetContent>
    </Sheet>
  )
}

type StockFormProps = { target: StockFormTarget; season: Season; onDone: () => void }

function StockForm({ target, season, onDone }: StockFormProps) {
  const editing = target.mode === 'edit' ? target.stock : null
  const queryClient = useQueryClient()
  const stocks = useQuery(facilityStockQueryOptions(season.id))
  const facilities = useQuery(masterOptionsQueryOptions('facilities'))
  const varieties = useQuery(masterOptionsQueryOptions('varieties'))
  const generations = useQuery(masterOptionsQueryOptions('generations'))
  const sizes = useQuery(
    masterListQueryOptions<VarietySeedSize>('variety-seed-sizes', { farmingSeasonId: season.id }),
  )
  const create = useMutation(createFacilityStockMutationOptions(queryClient))
  const update = useMutation(updateFacilityStockMutationOptions(queryClient))
  const saveError = create.error ?? update.error
  const [defaultValues] = useState<StockFormValues>(() =>
    target.mode === 'edit'
      ? {
          facilityId: target.stock.facility.id,
          varietyId: target.stock.variety.id,
          seedSizeId: target.stock.seedSize.id,
          generationId: target.stock.generation.id,
          initialBags: String(target.stock.initialBags),
        }
      : DEFAULT_VALUES,
  )

  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: stockFormSchema(stocks.data ?? [], editing) },
    onSubmit: async ({ value }) => {
      try {
        if (editing) {
          const changes = changesTo(editing, value)
          if (Object.keys(changes).length > 0) {
            await update.mutateAsync({ id: editing.id, changes })
          }
        } else {
          await create.mutateAsync({
            farmingSeasonId: season.id,
            ...value,
            initialBags: Number(value.initialBags),
          })
        }
        onDone()
      } catch {
        // Shown above the footer from `saveError`; the form keeps what was typed.
      }
    },
  })

  /**
   * The "already has this stock line" error sits on the generation but depends on every
   * choice. A submit error only clears when its own field changes, which would otherwise
   * leave the form blocked after fixing a different one.
   */
  const clearDuplicateError = () => void form.validateField('generationId', 'change')

  const loadError =
    stocks.error ?? facilities.error ?? varieties.error ?? generations.error ?? sizes.error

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
        <SheetTitle>{editing ? 'Edit stock' : 'Add stock'}</SheetTitle>
        <SheetDescription>
          {editing
            ? `Correct what was recorded as loaded for season ${season.name}.`
            : `Record bags loaded into cold storage for season ${season.name}.`}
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

        <FormSection icon={Warehouse} title="Facility" description="Where the bags are stored">
          <form.AppField name="facilityId" listeners={{ onChange: clearDuplicateError }}>
            {(field) => (
              <field.SelectField
                label="Cold storage"
                options={withCurrent(optionsOf(facilities.data ?? []), editing?.facility)}
                placeholder="Choose a facility"
                disabled={facilities.isPending}
              />
            )}
          </form.AppField>
        </FormSection>

        <FormSection icon={Package} title="Seed" description="What was loaded, and how much">
          <div className="grid gap-4 sm:grid-cols-2">
            <form.AppField
              name="varietyId"
              listeners={{
                onChange: () => {
                  form.setFieldValue('seedSizeId', '')
                  clearDuplicateError()
                },
              }}
            >
              {(field) => (
                <field.SelectField
                  label="Variety"
                  options={withCurrent(optionsOf(varieties.data ?? []), editing?.variety)}
                  placeholder="Choose a variety"
                  disabled={varieties.isPending}
                />
              )}
            </form.AppField>
            <form.Subscribe selector={({ values }) => values.varietyId}>
              {(varietyId) => {
                const offered = (sizes.data ?? []).filter(
                  (entry) => entry.isActive && entry.varietyId === varietyId,
                )
                const sizeOptions = withCurrent(
                  optionsOf(offered.map(({ seedSize }) => seedSize)),
                  editing?.variety.id === varietyId ? editing.seedSize : null,
                )
                const hasNone = varietyId !== '' && sizes.isSuccess && sizeOptions.length === 0
                return (
                  <form.AppField name="seedSizeId" listeners={{ onChange: clearDuplicateError }}>
                    {(field) => (
                      <field.SelectField
                        label="Seed size"
                        options={sizeOptions}
                        placeholder={varietyId ? 'Choose a seed size' : 'Choose a variety first'}
                        disabled={!varietyId || sizes.isPending || hasNone}
                        description={
                          hasNone
                            ? `No sizes are set up for this variety in season ${season.name}. Add them in Masters.`
                            : undefined
                        }
                      />
                    )}
                  </form.AppField>
                )
              }}
            </form.Subscribe>
            <form.AppField name="generationId">
              {(field) => (
                <field.SelectField
                  label="Generation"
                  options={withCurrent(optionsOf(generations.data ?? []), editing?.generation)}
                  placeholder="Choose a generation"
                  disabled={generations.isPending}
                />
              )}
            </form.AppField>
            <form.AppField name="initialBags">
              {(field) => (
                <field.TextField
                  label="Initial bags"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="2400"
                  className="tabular-nums"
                />
              )}
            </form.AppField>
          </div>
          {editing && editing.removedBags > 0 && (
            <form.Subscribe selector={({ values }) => isOtherSeed(editing, values)}>
              {(changesPasses) =>
                changesPasses && (
                  <Alert>
                    <TriangleAlert />
                    <AlertTitle>Its gate passes change too</AlertTitle>
                    <AlertDescription>
                      Gate passes already made from this stock line will show the new details.
                    </AlertDescription>
                  </Alert>
                )
              }
            </form.Subscribe>
          )}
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
            {editing ? 'Save changes' : 'Add stock'}
          </form.SubmitButton>
        </form.AppForm>
      </SheetFooter>
    </form>
  )
}
