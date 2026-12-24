import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CircleAlert, ClipboardList, TriangleAlert, UserRound } from 'lucide-react'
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
import { localDayKey } from '@/features/farmers/components/farmer-table/labels'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { seedContractsQueryOptions } from '@/features/seed-contracts/api/seed-contracts.queries'
import type { SeedContract } from '@/features/seed-contracts/api/types'
import { formatDate, formatDecimal, formatNumber } from '@/lib/format'
import {
  createSeedRequisitionMutationOptions,
  updateSeedRequisitionMutationOptions,
} from '../api/seed-requisitions.mutations'
import type { SeedRequisition, UpdateSeedRequisitionBody } from '../api/types'
import { requisitionFormSchema, type RequisitionFormValues } from '../schemas'

export type RequisitionFormTarget =
  | { mode: 'create' }
  | { mode: 'edit'; requisition: SeedRequisition }

type RequisitionFormSheetProps = {
  /** `null` while closed. */
  target: RequisitionFormTarget | null
  season: Season
  onClose: () => void
}

export function RequisitionFormSheet({ target, season, onClose }: RequisitionFormSheetProps) {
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
        {target && <RequisitionForm target={target} season={season} onDone={onClose} />}
      </SheetContent>
    </Sheet>
  )
}

/** Today, or blank when today is outside the season. */
function defaultRequisitionDate({ startDate, endDate }: Season) {
  const today = localDayKey(new Date().toISOString())
  return today >= startDate && today <= endDate ? today : ''
}

const quantityLabel = (unit: SeedContract['unit'], value: number) =>
  unit === 'ACRES' ? `${formatDecimal(value)} acres` : `${formatNumber(value)} bags`

/** Farmers with something left to request, by name. */
function farmerOptionsOf(contracts: ReadonlyArray<SeedContract>) {
  const byId = new Map(contracts.map(({ farmer }) => [farmer.id, farmer]))
  return [...byId.values()]
    .map((farmer) => ({
      value: farmer.id,
      label: farmer.name,
      hint: `${farmer.accountNumber} · ${farmer.station.name}`,
    }))
    .sort((a, b) => a.label.localeCompare(b.label))
}

const contractLabel = ({ variety, seedSize, unit, remaining }: SeedContract) =>
  `${variety.name}${seedSize ? ` ${seedSize.name}` : ''} · ${quantityLabel(unit, remaining)} left`

/** Contracts that can be drawn from. An edited requisition's own amount counts as free again. */
function availableContracts(
  contracts: ReadonlyArray<SeedContract>,
  editing: SeedRequisition | null,
): SeedContract[] {
  if (!editing) return contracts.filter((contract) => contract.remaining > 0)
  return contracts
    .filter((contract) => contract.id === editing.contractId)
    .map((contract) => ({
      ...contract,
      // Rounded because adding decimals can leave a stray fraction behind.
      remaining: Math.round((contract.remaining + editing.requested) * 100) / 100,
    }))
}

function changesTo(
  requisition: SeedRequisition,
  value: RequisitionFormValues,
): UpdateSeedRequisitionBody {
  const quantity = Number(value.quantity)
  const remarks = value.remarks.trim() || null
  return {
    ...(quantity !== requisition.requested && { quantity }),
    ...(value.requisitionDate !== requisition.requisitionDate && {
      requisitionDate: value.requisitionDate,
    }),
    ...(value.requestedDeliveryDate !== requisition.requestedDeliveryDate && {
      requestedDeliveryDate: value.requestedDeliveryDate,
    }),
    ...(remarks !== requisition.remarks && { remarks }),
  }
}

type RequisitionFormProps = { target: RequisitionFormTarget; season: Season; onDone: () => void }

function RequisitionForm({ target, season, onDone }: RequisitionFormProps) {
  const editing = target.mode === 'edit' ? target.requisition : null
  const queryClient = useQueryClient()
  const contracts = useQuery(seedContractsQueryOptions(season.id))
  const create = useMutation(createSeedRequisitionMutationOptions(queryClient))
  const update = useMutation(updateSeedRequisitionMutationOptions(queryClient))
  const saveError = create.error ?? update.error
  const available = availableContracts(contracts.data ?? [], editing)

  const [defaultValues] = useState<RequisitionFormValues>(() =>
    target.mode === 'edit'
      ? {
          farmerId: target.requisition.farmer.id,
          contractId: target.requisition.contractId,
          quantity: String(target.requisition.requested),
          requisitionDate: target.requisition.requisitionDate,
          requestedDeliveryDate: target.requisition.requestedDeliveryDate,
          remarks: target.requisition.remarks ?? '',
        }
      : {
          farmerId: '',
          contractId: '',
          quantity: '',
          requisitionDate: defaultRequisitionDate(season),
          requestedDeliveryDate: '',
          remarks: '',
        },
  )

  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: requisitionFormSchema(available) },
    onSubmit: async ({ value }) => {
      const contract = available.find(({ id }) => id === value.contractId)
      if (!contract) return
      try {
        if (editing) {
          const changes = changesTo(editing, value)
          if (Object.keys(changes).length > 0) {
            await update.mutateAsync({ requisition: editing, changes })
          }
        } else {
          await create.mutateAsync({
            unit: contract.unit,
            contractId: contract.id,
            quantity: Number(value.quantity),
            requisitionDate: value.requisitionDate,
            requestedDeliveryDate: value.requestedDeliveryDate,
            remarks: value.remarks.trim() || null,
          })
        }
        onDone()
      } catch {
        // Shown above the footer from `saveError`; the form keeps what was typed.
      }
    },
  })

  const farmerOptions = farmerOptionsOf(available)

  /**
   * The delivery date's error depends on the requisition date. A submit error only clears when
   * its own field changes, which would otherwise leave the form blocked after fixing the other.
   */
  const clearDeliveryDateError = () => void form.validateField('requestedDeliveryDate', 'change')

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
        <SheetTitle>{editing ? 'Edit seed requisition' : 'Add seed requisition'}</SheetTitle>
        <SheetDescription>
          {editing
            ? `Correct ${editing.farmer.name}’s requisition for season ${season.name}.`
            : `Request seed against a farmer’s contract for season ${season.name}.`}
        </SheetDescription>
      </SheetHeader>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-muted/30 p-4">
        {contracts.error && (
          <Alert variant="destructive">
            <CircleAlert />
            <AlertTitle>Could not load contracts</AlertTitle>
            <AlertDescription>{contracts.error.message}</AlertDescription>
          </Alert>
        )}

        {editing?.status === 'APPROVED' && (
          <Alert>
            <TriangleAlert />
            <AlertTitle>This requisition is approved</AlertTitle>
            <AlertDescription>
              Saving a change sends it back to pending, so it will need approval again.
            </AlertDescription>
          </Alert>
        )}

        {editing ? (
          <FormSection
            icon={UserRound}
            title="Farmer and contract"
            description="The contract of a requisition cannot be changed"
          >
            <FixedDetails
              items={[
                {
                  label: 'Farmer',
                  value: editing.farmer.name,
                  hint: `${editing.farmer.accountNumber} · ${editing.farmer.station.name}`,
                },
                {
                  label: 'Contract',
                  value: [editing.variety.name, editing.seedSize?.name].filter(Boolean).join(' '),
                },
              ]}
            />
          </FormSection>
        ) : (
          <FormSection
            icon={UserRound}
            title="Farmer and contract"
            description="Only contracts with something left to request are listed"
          >
            <form.AppField
              name="farmerId"
              listeners={{
                onChange: ({ value }) => {
                  const own = available.filter(({ farmer }) => farmer.id === value)
                  // Nothing to choose when the farmer has a single contract.
                  form.setFieldValue('contractId', own.length === 1 ? own[0].id : '')
                  form.setFieldValue('quantity', '')
                },
              }}
            >
              {() => (
                <ComboboxField
                  label="Farmer"
                  options={farmerOptions}
                  placeholder={contracts.isPending ? 'Loading farmers…' : 'Search farmers'}
                  emptyMessage={
                    farmerOptions.length > 0
                      ? 'No farmers match.'
                      : `Nothing is left to request for season ${season.name}.`
                  }
                  disabled={contracts.isPending}
                />
              )}
            </form.AppField>
            <form.Subscribe selector={({ values }) => values.farmerId}>
              {(farmerId) => (
                <form.AppField
                  name="contractId"
                  listeners={{ onChange: () => form.setFieldValue('quantity', '') }}
                >
                  {(field) => (
                    <field.SelectField
                      label="Contract"
                      options={available
                        .filter(({ farmer }) => farmer.id === farmerId)
                        .map((contract) => ({ value: contract.id, label: contractLabel(contract) }))}
                      placeholder={farmerId ? 'Choose a contract' : 'Choose a farmer first'}
                      disabled={!farmerId}
                    />
                  )}
                </form.AppField>
              )}
            </form.Subscribe>
          </FormSection>
        )}

        <FormSection
          icon={ClipboardList}
          title="Requisition"
          description="How much is requested, and when it is needed"
        >
          <form.Subscribe
            selector={({ values }) => [values.contractId, values.requisitionDate] as const}
          >
            {([contractId, requisitionDate]) => {
              const contract = available.find(({ id }) => id === contractId)
              const isBags = contract?.unit === 'BAGS'
              return (
                <>
                  {contract && (
                    <p className="text-sm text-muted-foreground">
                      <span className="font-medium text-foreground">
                        {quantityLabel(contract.unit, contract.remaining)}{' '}
                        {editing ? 'available' : 'left'}
                      </span>{' '}
                      of {quantityLabel(contract.unit, contract.contracted)} contracted on{' '}
                      {formatDate(contract.contractDate)}
                    </p>
                  )}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <form.AppField name="quantity">
                      {(field) => (
                        <field.TextField
                          label={contract ? (isBags ? 'Bags' : 'Acres') : 'Quantity'}
                          inputMode={isBags ? 'numeric' : 'decimal'}
                          autoComplete="off"
                          disabled={!contract}
                          className="tabular-nums"
                        />
                      )}
                    </form.AppField>
                    <form.AppField name="remarks">
                      {(field) => <field.TextField label="Remarks (optional)" autoComplete="off" />}
                    </form.AppField>
                    <form.AppField
                      name="requisitionDate"
                      listeners={{ onChange: clearDeliveryDateError }}
                    >
                      {(field) => (
                        <field.TextField
                          label="Requisition date"
                          type="date"
                          min={season.startDate}
                          max={season.endDate}
                        />
                      )}
                    </form.AppField>
                    <form.AppField name="requestedDeliveryDate">
                      {(field) => (
                        <field.TextField
                          label="Requested delivery date"
                          type="date"
                          min={requisitionDate || season.startDate}
                          max={season.endDate}
                        />
                      )}
                    </form.AppField>
                  </div>
                </>
              )
            }}
          </form.Subscribe>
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
            {editing ? 'Save changes' : 'Add requisition'}
          </form.SubmitButton>
        </form.AppForm>
      </SheetFooter>
    </form>
  )
}
