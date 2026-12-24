import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CircleAlert, PackageMinus, Warehouse } from 'lucide-react'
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
import type { Season } from '@/features/seasons/api/seasons.queries'
import { optionsOf } from '@/features/seed-contracts/lib/filters'
import { formatNumber } from '@/lib/format'
import { createNikasiMutationOptions, updateNikasiMutationOptions } from '../api/cold-storage.mutations'
import { facilityStockQueryOptions } from '../api/cold-storage.queries'
import type { FacilityStock, NikasiGatePass, UpdateNikasiBody } from '../api/types'
import { stockLabel } from '../lib/summary'
import { nikasiFormSchema, type NikasiFormValues } from '../schemas'

/** Choices already made where the form was opened from. */
export type NikasiPreset = { facilityId?: string; facilityStockId?: string }

export type NikasiFormTarget =
  | { mode: 'create'; preset: NikasiPreset }
  | { mode: 'edit'; pass: NikasiGatePass }

type NikasiFormSheetProps = {
  /** `null` while closed. */
  target: NikasiFormTarget | null
  season: Season
  onClose: () => void
}

export function NikasiFormSheet({ target, season, onClose }: NikasiFormSheetProps) {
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
        {target && <NikasiForm target={target} season={season} onDone={onClose} />}
      </SheetContent>
    </Sheet>
  )
}

/** Today, or blank when today is outside the season. */
function defaultGatePassDate({ startDate, endDate }: Season) {
  const today = localDayKey(new Date().toISOString())
  return today >= startDate && today <= endDate ? today : ''
}

/** Lines that can be drawn from. An edited pass's own bags count as in store again. */
function availableStocks(stocks: ReadonlyArray<FacilityStock>, editing: NikasiGatePass | null) {
  if (!editing) return stocks.filter(({ currentBags }) => currentBags > 0)
  return stocks
    .filter(({ id }) => id === editing.facilityStockId)
    .map((stock) => ({ ...stock, currentBags: stock.currentBags + editing.bags }))
}

function changesTo(pass: NikasiGatePass, value: NikasiFormValues): UpdateNikasiBody {
  const bags = Number(value.bags)
  return {
    ...(value.gatePassDate !== pass.gatePassDate && { gatePassDate: value.gatePassDate }),
    ...(bags !== pass.bags && { bags }),
  }
}

type NikasiFormProps = { target: NikasiFormTarget; season: Season; onDone: () => void }

function NikasiForm({ target, season, onDone }: NikasiFormProps) {
  const editing = target.mode === 'edit' ? target.pass : null
  const queryClient = useQueryClient()
  const stocks = useQuery(facilityStockQueryOptions(season.id))
  const create = useMutation(createNikasiMutationOptions(queryClient))
  const update = useMutation(updateNikasiMutationOptions(queryClient))
  const saveError = create.error ?? update.error
  const available = availableStocks(stocks.data ?? [], editing)

  /** The facility's only line, or blank when there is a choice to make. */
  const onlyLineOf = (facilityId: string) => {
    const own = available.filter(({ facility }) => facility.id === facilityId)
    return own.length === 1 ? own[0].id : ''
  }

  const [defaultValues] = useState<NikasiFormValues>(() => {
    if (target.mode === 'edit') {
      const { facility, facilityStockId, gatePassDate, bags } = target.pass
      return { facilityId: facility.id, facilityStockId, gatePassDate, bags: String(bags) }
    }
    const { facilityId = '', facilityStockId } = target.preset
    return {
      facilityId,
      facilityStockId: facilityStockId ?? (facilityId ? onlyLineOf(facilityId) : ''),
      gatePassDate: defaultGatePassDate(season),
      bags: '',
    }
  })

  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: nikasiFormSchema(available, season) },
    onSubmit: async ({ value }) => {
      try {
        if (editing) {
          const changes = changesTo(editing, value)
          if (Object.keys(changes).length > 0) {
            await update.mutateAsync({ id: editing.id, changes })
          }
        } else {
          await create.mutateAsync({
            facilityStockId: value.facilityStockId,
            gatePassDate: value.gatePassDate,
            bags: Number(value.bags),
          })
        }
        onDone()
      } catch {
        // Shown above the footer from `saveError`; the form keeps what was typed.
      }
    },
  })

  /**
   * How many bags are allowed depends on the stock line. A submit error only clears when its
   * own field changes, which would otherwise leave the form blocked after switching lines.
   */
  const clearBagsError = () => void form.validateField('bags', 'change')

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
        <SheetTitle>{editing ? 'Edit nikasi gate pass' : 'New nikasi gate pass'}</SheetTitle>
        <SheetDescription>
          {editing
            ? `Correct a gate pass of season ${season.name}. The stock line updates with it.`
            : `Take bags out of cold storage for season ${season.name}.`}
        </SheetDescription>
      </SheetHeader>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-muted/30 p-4">
        {stocks.error && (
          <Alert variant="destructive">
            <CircleAlert />
            <AlertTitle>Could not load the stock</AlertTitle>
            <AlertDescription>{stocks.error.message}</AlertDescription>
          </Alert>
        )}
        {!editing && stocks.isSuccess && available.length === 0 && (
          <Alert>
            <Warehouse />
            <AlertTitle>Nothing is in store</AlertTitle>
            <AlertDescription>
              Every line for season {season.name} is empty. Add stock before taking bags out.
            </AlertDescription>
          </Alert>
        )}

        {editing ? (
          <FormSection
            icon={Warehouse}
            title="Taken from"
            description="To use another stock line, cancel this gate pass and make a new one"
          >
            <FixedDetails
              items={[
                { label: 'Cold storage', value: editing.facility.name },
                { label: 'Stock line', value: stockLabel(editing) },
              ]}
            />
          </FormSection>
        ) : (
          <FormSection
            icon={Warehouse}
            title="Taken from"
            description="Only stock with bags left is listed"
          >
            <form.AppField
              name="facilityId"
              listeners={{
                onChange: ({ value }) => {
                  form.setFieldValue('facilityStockId', onlyLineOf(value))
                  clearBagsError()
                },
              }}
            >
              {(field) => (
                <field.SelectField
                  label="Cold storage"
                  options={optionsOf(available.map(({ facility }) => facility))}
                  placeholder={stocks.isPending ? 'Loading stock…' : 'Choose a facility'}
                  disabled={available.length === 0}
                />
              )}
            </form.AppField>
            <form.Subscribe selector={({ values }) => values.facilityId}>
              {(facilityId) => (
                <form.AppField name="facilityStockId" listeners={{ onChange: clearBagsError }}>
                  {(field) => (
                    <field.SelectField
                      label="Stock line"
                      options={available
                        .filter(({ facility }) => facility.id === facilityId)
                        .map((stock) => ({
                          value: stock.id,
                          label: `${stockLabel(stock)} · ${formatNumber(stock.currentBags)} left`,
                        }))}
                      placeholder={facilityId ? 'Choose a stock line' : 'Choose a facility first'}
                      disabled={!facilityId}
                    />
                  )}
                </form.AppField>
              )}
            </form.Subscribe>
          </FormSection>
        )}

        <FormSection icon={PackageMinus} title="Gate pass" description="When, and how many bags">
          <div className="grid gap-4 sm:grid-cols-2">
            <form.AppField name="gatePassDate">
              {(field) => (
                <field.TextField
                  label="Gate pass date"
                  type="date"
                  min={season.startDate}
                  max={season.endDate}
                />
              )}
            </form.AppField>
            <form.AppField name="bags">
              {(field) => (
                <field.TextField
                  label="Bags"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="200"
                  className="tabular-nums"
                />
              )}
            </form.AppField>
          </div>
          <form.Subscribe
            selector={({ values }) => [values.facilityStockId, values.bags] as const}
          >
            {([facilityStockId, bags]) => (
              <StockAfterPass
                stock={available.find(({ id }) => id === facilityStockId)}
                bags={bags.trim()}
                isEditing={editing !== null}
              />
            )}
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
            {editing ? 'Save changes' : 'Create gate pass'}
          </form.SubmitButton>
        </form.AppForm>
      </SheetFooter>
    </form>
  )
}

/** What the chosen line holds now, and what this pass would leave. */
function StockAfterPass({
  stock,
  bags,
  isEditing,
}: {
  stock: FacilityStock | undefined
  bags: string
  isEditing: boolean
}) {
  if (!stock) return null
  const taken = /^\d+$/.test(bags) ? Number(bags) : 0
  const after = stock.currentBags - taken

  return (
    <p
      aria-live="polite"
      className="rounded-lg bg-muted/60 px-3 py-2 text-sm text-muted-foreground tabular-nums"
    >
      <span className="font-medium text-foreground">{formatNumber(stock.currentBags)}</span>{' '}
      {isEditing ? 'available for this pass' : 'in store'}
      {taken > 0 &&
        (after >= 0 ? (
          <>
            , <span className="font-medium text-foreground">{formatNumber(after)}</span>{' '}
            {isEditing ? 'left in store' : 'after this pass'}
          </>
        ) : (
          <span className="text-destructive">, {formatNumber(-after)} too many</span>
        ))}
    </p>
  )
}
