import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CircleAlert, FileSignature, TriangleAlert, UserRound } from 'lucide-react'
import { useAppForm } from '@/components/form/form-hook'
import { FixedDetails } from '@/components/shared/fixed-details'
import { SegmentedControl } from '@/components/shared/segmented-control'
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
import { rosterQueryOptions } from '@/features/farmers/api/farmers.queries'
import { ComboboxField } from '@/features/farmers/components/combobox-field'
import { FormSection } from '@/features/farmers/components/farmer-form-section'
import { localDayKey } from '@/features/farmers/components/farmer-table/labels'
import {
  masterListQueryOptions,
  masterOptionsQueryOptions,
} from '@/features/masters/api/masters.queries'
import type { VarietySeedSize } from '@/features/masters/api/types'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { withCurrent } from '@/lib/options'
import {
  createSeedContractMutationOptions,
  updateSeedContractMutationOptions,
} from '../api/seed-contracts.mutations'
import type { ContractUnit, SeedContract, UpdateSeedContractBody } from '../api/types'
import { optionsOf } from '../lib/filters'
import { contractFormSchema, NO_SEED_SIZE, type ContractFormValues } from '../schemas'

const UNIT_OPTIONS = [
  { value: 'ACRES', label: 'Acres' },
  { value: 'BAGS', label: 'Bags' },
] as const

export type ContractFormTarget =
  | { mode: 'create'; unit: ContractUnit }
  | { mode: 'edit'; contract: SeedContract }

type ContractFormSheetProps = {
  /** `null` while closed. */
  target: ContractFormTarget | null
  season: Season
  onClose: () => void
}

export function ContractFormSheet({ target, season, onClose }: ContractFormSheetProps) {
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
        {target && <ContractForm target={target} season={season} onDone={onClose} />}
      </SheetContent>
    </Sheet>
  )
}

type ContractFormProps = { target: ContractFormTarget; season: Season; onDone: () => void }

function changesTo(contract: SeedContract, value: ContractFormValues): UpdateSeedContractBody {
  const seedSizeId = value.seedSizeId === NO_SEED_SIZE ? null : value.seedSizeId
  const quantity = Number(value.quantity)
  return {
    ...(value.varietyId !== contract.variety.id && { varietyId: value.varietyId }),
    ...(seedSizeId !== (contract.seedSize?.id ?? null) && { seedSizeId }),
    ...(quantity !== contract.contracted && { quantity }),
    ...(value.contractDate !== contract.contractDate && { contractDate: value.contractDate }),
  }
}

/** Today, or blank when today is outside the season. */
function defaultContractDate({ startDate, endDate }: Season) {
  const today = localDayKey(new Date().toISOString())
  return today >= startDate && today <= endDate ? today : ''
}

function ContractForm({ target, season, onDone }: ContractFormProps) {
  const editing = target.mode === 'edit' ? target.contract : null
  const queryClient = useQueryClient()
  const roster = useQuery(rosterQueryOptions(season.id))
  const varieties = useQuery(masterOptionsQueryOptions('varieties'))
  const sizes = useQuery(
    masterListQueryOptions<VarietySeedSize>('variety-seed-sizes', { farmingSeasonId: season.id }),
  )
  const create = useMutation(createSeedContractMutationOptions(queryClient))
  const update = useMutation(updateSeedContractMutationOptions(queryClient))
  const saveError = create.error ?? update.error

  const [defaultValues] = useState<ContractFormValues>(() =>
    target.mode === 'edit'
      ? {
          unit: target.contract.unit,
          farmerId: target.contract.farmer.id,
          varietyId: target.contract.variety.id,
          seedSizeId: target.contract.seedSize?.id ?? NO_SEED_SIZE,
          quantity: String(target.contract.contracted),
          contractDate: target.contract.contractDate,
        }
      : {
          unit: target.unit,
          farmerId: '',
          varietyId: '',
          seedSizeId: '',
          quantity: '',
          contractDate: defaultContractDate(season),
        },
  )

  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: contractFormSchema(editing) },
    onSubmit: async ({ value }) => {
      const hasSize = value.seedSizeId !== '' && value.seedSizeId !== NO_SEED_SIZE
      try {
        if (editing) {
          const changes = changesTo(editing, value)
          if (Object.keys(changes).length > 0) {
            await update.mutateAsync({ contract: editing, changes })
          }
        } else {
          await create.mutateAsync({
            farmingSeasonId: season.id,
            farmerId: value.farmerId,
            varietyId: value.varietyId,
            seedSizeId: hasSize ? value.seedSizeId : null,
            contractDate: value.contractDate,
            unit: value.unit,
            quantity: Number(value.quantity),
          })
        }
        onDone()
      } catch {
        // Shown above the footer from `saveError`; the form keeps what was typed.
      }
    },
  })

  const farmerOptions = (roster.data ?? [])
    .filter((entry) => entry.status === 'SELECTED')
    .map(({ farmer }) => ({
      value: farmer.id,
      label: farmer.name,
      hint: `${farmer.accountNumber} · ${farmer.station.name}`,
    }))
  const varietyOptions = withCurrent(optionsOf(varieties.data ?? []), editing?.variety)
  const loadError = roster.error ?? varieties.error ?? sizes.error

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
        <SheetTitle>{editing ? 'Edit seed contract' : 'Add seed contract'}</SheetTitle>
        <SheetDescription>
          {editing
            ? `Correct ${editing.farmer.name}’s contract for season ${season.name}.`
            : `Contract a farmer for season ${season.name}, in acres or bags.`}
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
            description="The farmer and the unit of a contract cannot be changed"
          >
            <FixedDetails
              items={[
                {
                  label: 'Farmer',
                  value: editing.farmer.name,
                  hint: `${editing.farmer.accountNumber} · ${editing.farmer.station.name}`,
                },
                { label: 'Contracted in', value: editing.unit === 'BAGS' ? 'Bags' : 'Acres' },
              ]}
            />
          </FormSection>
        ) : (
          <FormSection icon={UserRound} title="Farmer" description="Who the contract is with">
            <form.AppField name="farmerId">
              {() => (
                <ComboboxField
                  label="Farmer"
                  options={farmerOptions}
                  placeholder={roster.isPending ? 'Loading farmers…' : 'Search farmers'}
                  emptyMessage={
                    farmerOptions.length > 0
                      ? 'No farmers match.'
                      : `No farmers contracted for season ${season.name} yet.`
                  }
                  disabled={roster.isPending}
                />
              )}
            </form.AppField>
          </FormSection>
        )}

        <FormSection
          icon={FileSignature}
          title="Contract"
          description="What is contracted, and how much"
        >
          {!editing && (
            <form.Field name="unit">
              {(field) => (
                <div className="flex flex-col gap-2">
                  <span className="text-sm font-medium">Contracted in</span>
                  <SegmentedControl
                    label="Contracted in"
                    options={UNIT_OPTIONS}
                    value={field.state.value}
                    onChange={(unit) => {
                      field.handleChange(unit)
                      form.setFieldValue('quantity', '')
                    }}
                  />
                </div>
              )}
            </form.Field>
          )}

          <form.Subscribe selector={({ values }) => [values.unit, values.varietyId] as const}>
            {([unit, varietyId]) => {
              const isBags = unit === 'BAGS'
              const sizeOptions = withCurrent(
                (sizes.data ?? [])
                  .filter((entry) => entry.isActive && entry.varietyId === varietyId)
                  .map((entry) => ({
                    value: entry.seedSizeId,
                    label: isBags
                      ? `${entry.seedSize.name} (${entry.seedBagsPerAcre} bags per acre)`
                      : entry.seedSize.name,
                  })),
                editing?.variety.id === varietyId ? editing.seedSize : null,
              )

              return (
                <div className="grid gap-4 sm:grid-cols-2">
                  <form.AppField
                    name="varietyId"
                    listeners={{ onChange: () => form.setFieldValue('seedSizeId', '') }}
                  >
                    {(field) => (
                      <field.SelectField
                        label="Variety"
                        options={varietyOptions}
                        placeholder="Choose a variety"
                      />
                    )}
                  </form.AppField>
                  <form.AppField name="seedSizeId">
                    {(field) => (
                      <field.SelectField
                        label={editing ? 'Seed size' : 'Seed size (optional)'}
                        options={[{ value: NO_SEED_SIZE, label: 'No seed size' }, ...sizeOptions]}
                        placeholder={varietyId ? 'Choose a seed size' : 'Choose a variety first'}
                        disabled={!varietyId || sizes.isPending}
                      />
                    )}
                  </form.AppField>
                  <form.AppField name="quantity">
                    {(field) => (
                      <field.TextField
                        label={isBags ? 'Bags' : 'Acres'}
                        inputMode={isBags ? 'numeric' : 'decimal'}
                        autoComplete="off"
                        placeholder={isBags ? '300' : '12.50'}
                        className="tabular-nums"
                      />
                    )}
                  </form.AppField>
                  <form.AppField name="contractDate">
                    {(field) => (
                      <field.TextField
                        label="Contract date"
                        type="date"
                        min={season.startDate}
                        max={season.endDate}
                      />
                    )}
                  </form.AppField>
                </div>
              )
            }}
          </form.Subscribe>
          {editing && editing.requested > 0 && (
            <form.Subscribe
              selector={({ values: { varietyId, seedSizeId } }) =>
                varietyId !== editing.variety.id ||
                (seedSizeId !== '' && seedSizeId !== (editing.seedSize?.id ?? NO_SEED_SIZE))
              }
            >
              {(isOtherSeed) =>
                isOtherSeed && (
                  <Alert>
                    <TriangleAlert />
                    <AlertTitle>Its requisitions change too</AlertTitle>
                    <AlertDescription>
                      Requisitions already made on this contract will show the new variety and seed
                      size.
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
            {editing ? 'Save changes' : 'Add contract'}
          </form.SubmitButton>
        </form.AppForm>
      </SheetFooter>
    </form>
  )
}
