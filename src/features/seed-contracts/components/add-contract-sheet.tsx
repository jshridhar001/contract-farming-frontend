import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CircleAlert, FileSignature, UserRound } from 'lucide-react'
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
import { createSeedContractMutationOptions } from '../api/seed-contracts.mutations'
import type { ContractUnit } from '../api/types'
import { optionsOf } from '../lib/filters'
import { contractFormSchema, NO_SEED_SIZE, type ContractFormValues } from '../schemas'
import { SegmentedControl } from './segmented-control'

const UNIT_OPTIONS = [
  { value: 'ACRES', label: 'Acres' },
  { value: 'BAGS', label: 'Bags' },
] as const

type AddContractSheetProps = {
  open: boolean
  season: Season
  defaultUnit: ContractUnit
  onClose: () => void
}

export function AddContractSheet({ open, onClose, ...formProps }: AddContractSheetProps) {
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
        {open && <ContractForm {...formProps} onDone={onClose} />}
      </SheetContent>
    </Sheet>
  )
}

type ContractFormProps = Omit<AddContractSheetProps, 'open' | 'onClose'> & { onDone: () => void }

/** Today, or blank when today is outside the season. */
function defaultContractDate({ startDate, endDate }: Season) {
  const today = localDayKey(new Date().toISOString())
  return today >= startDate && today <= endDate ? today : ''
}

function ContractForm({ season, defaultUnit, onDone }: ContractFormProps) {
  const queryClient = useQueryClient()
  const roster = useQuery(rosterQueryOptions(season.id))
  const varieties = useQuery(masterOptionsQueryOptions('varieties'))
  const sizes = useQuery(
    masterListQueryOptions<VarietySeedSize>('variety-seed-sizes', { farmingSeasonId: season.id }),
  )
  const create = useMutation(createSeedContractMutationOptions(queryClient))

  const [defaultValues] = useState<ContractFormValues>(() => ({
    unit: defaultUnit,
    farmerId: '',
    varietyId: '',
    seedSizeId: '',
    quantity: '',
    contractDate: defaultContractDate(season),
  }))

  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: contractFormSchema },
    onSubmit: async ({ value }) => {
      const hasSize = value.seedSizeId !== '' && value.seedSizeId !== NO_SEED_SIZE
      try {
        await create.mutateAsync({
          farmingSeasonId: season.id,
          farmerId: value.farmerId,
          varietyId: value.varietyId,
          seedSizeId: hasSize ? value.seedSizeId : null,
          contractDate: value.contractDate,
          unit: value.unit,
          quantity: Number(value.quantity),
        })
        onDone()
      } catch {
        // Shown above the footer from `create.error`; the form keeps what was typed.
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
  const varietyOptions = optionsOf(varieties.data ?? [])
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
        <SheetTitle>Add seed contract</SheetTitle>
        <SheetDescription>Contract a farmer for season {season.name}, in acres or bags.</SheetDescription>
      </SheetHeader>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-muted/30 p-4">
        {loadError && (
          <Alert variant="destructive">
            <CircleAlert />
            <AlertTitle>Could not load the form's choices</AlertTitle>
            <AlertDescription>{loadError.message}</AlertDescription>
          </Alert>
        )}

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

        <FormSection
          icon={FileSignature}
          title="Contract"
          description="What is contracted, and how much"
        >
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

          <form.Subscribe selector={({ values }) => [values.unit, values.varietyId] as const}>
            {([unit, varietyId]) => {
              const isBags = unit === 'BAGS'
              const sizeOptions = (sizes.data ?? [])
                .filter((entry) => entry.isActive && entry.varietyId === varietyId)
                .map((entry) => ({
                  value: entry.seedSizeId,
                  label: isBags
                    ? `${entry.seedSize.name} (${entry.seedBagsPerAcre} bags per acre)`
                    : entry.seedSize.name,
                }))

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
                        label="Seed size (optional)"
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
        </FormSection>
      </div>

      {create.isError && (
        <div className="border-t p-4">
          <Alert variant="destructive">
            <CircleAlert />
            <AlertTitle>Could not save</AlertTitle>
            <AlertDescription>{create.error.message}</AlertDescription>
          </Alert>
        </div>
      )}

      <SheetFooter className="mt-0 flex-col-reverse border-t sm:flex-row sm:justify-end">
        <SheetClose render={<Button variant="outline" type="button" />}>Cancel</SheetClose>
        <form.AppForm>
          <form.SubmitButton>Add contract</form.SubmitButton>
        </form.AppForm>
      </SheetFooter>
    </form>
  )
}
