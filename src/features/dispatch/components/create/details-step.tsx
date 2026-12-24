import { useState } from 'react'
import { CircleAlert, NotebookPen, Package, Scale, Truck } from 'lucide-react'
import { useAppForm } from '@/components/form/form-hook'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { FormSection } from '@/features/farmers/components/farmer-form-section'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { formatNumber } from '@/lib/format'
import type { DispatchLoad } from '../../lib/dispatchable'
import { bagsOf } from '../../lib/summary'
import { dispatchDetailsSchema, type DispatchDetailsValues } from '../../schemas'

type DetailsStepProps = {
  season: Season
  loads: DispatchLoad[]
  /** What was typed before, when coming back to this step. */
  initialValues: DispatchDetailsValues
  onValuesChange: (values: DispatchDetailsValues) => void
  onBack: () => void
  /** Why the last save failed. */
  error: string | null
  onSubmit: (values: DispatchDetailsValues) => Promise<void>
}

export function DetailsStep({
  season,
  loads,
  initialValues,
  onValuesChange,
  onBack,
  error,
  onSubmit,
}: DetailsStepProps) {
  const [defaultValues] = useState(initialValues)
  const totalBags = bagsOf(loads.flatMap((load) => load.lines))

  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: dispatchDetailsSchema(season) },
    listeners: { onChange: ({ formApi }) => onValuesChange(formApi.state.values) },
    onSubmit: ({ value }) => onSubmit(value),
  })

  /**
   * The gross weight's error depends on the tare weight. A submit error only clears when its
   * own field changes, which would otherwise leave the form blocked after fixing the other.
   */
  const clearGrossWeightError = () => void form.validateField('grossWeightKg', 'change')

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onKeyDown={(event) => {
        // Enter in a field should not create the dispatch by accident.
        if (event.key === 'Enter' && event.target instanceof HTMLInputElement) {
          event.preventDefault()
        }
      }}
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <FormSection icon={Package} title="Load" description="Check what goes on the truck">
        <LoadReview loads={loads} />
        <Button variant="outline" size="sm" className="w-fit" onClick={onBack}>
          Edit selection
        </Button>
      </FormSection>

      <FormSection icon={Truck} title="Transport" description="When, where to and on which truck">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <form.AppField name="dispatchDate">
            {(field) => (
              <field.TextField
                label="Dispatch date"
                type="date"
                min={season.startDate}
                max={season.endDate}
              />
            )}
          </form.AppField>
          <form.AppField name="truckNumber">
            {(field) => (
              <field.TextField
                label="Truck number"
                placeholder="PB08 AB 1234"
                autoComplete="off"
                format={(value) => value.toUpperCase()}
              />
            )}
          </form.AppField>
          <form.AppField name="toLocation">
            {(field) => (
              <field.TextField
                label="Destination"
                placeholder="Village or town"
                autoComplete="off"
              />
            )}
          </form.AppField>
          <form.AppField name="driverMobileNumber">
            {(field) => (
              <field.TextField
                label="Driver mobile (optional)"
                inputMode="numeric"
                placeholder="10-digit number"
                autoComplete="off"
                startAddon="+91"
                format={(value) => value.replace(/\D/g, '').slice(0, 10)}
              />
            )}
          </form.AppField>
          <form.AppField name="gatePassNumber">
            {(field) => <field.TextField label="Gate pass number (optional)" autoComplete="off" />}
          </form.AppField>
        </div>
      </FormSection>

      <FormSection icon={Scale} title="Weights" description="From the weighbridge slip, if you have it">
        <div className="grid gap-4 sm:grid-cols-3">
          <form.AppField name="weightSlipNumber">
            {(field) => <field.TextField label="Weight slip number (optional)" autoComplete="off" />}
          </form.AppField>
          <form.AppField name="grossWeightKg">
            {(field) => (
              <field.TextField
                label="Gross weight in kg (optional)"
                inputMode="decimal"
                autoComplete="off"
                className="tabular-nums"
              />
            )}
          </form.AppField>
          <form.AppField name="tareWeightKg" listeners={{ onChange: clearGrossWeightError }}>
            {(field) => (
              <field.TextField
                label="Tare weight in kg (optional)"
                inputMode="decimal"
                autoComplete="off"
                className="tabular-nums"
              />
            )}
          </form.AppField>
        </div>
        <form.Subscribe
          selector={({ values }) => [values.grossWeightKg, values.tareWeightKg] as const}
        >
          {([gross, tare]) => <NetWeight gross={gross} tare={tare} bags={totalBags} />}
        </form.Subscribe>
      </FormSection>

      <FormSection icon={NotebookPen} title="Remarks" description="Anything else worth noting">
        <form.AppField name="remarks">
          {(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Remarks (optional)</FieldLabel>
                <Textarea
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  aria-invalid={isInvalid}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        </form.AppField>
      </FormSection>

      {error && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Could not create the dispatch</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
        <Button variant="outline" onClick={onBack}>
          Back
        </Button>
        <form.AppForm>
          <form.SubmitButton pendingLabel="Creating…">Create dispatch</form.SubmitButton>
        </form.AppForm>
      </div>
    </form>
  )
}

/** The batches on the truck, and how many bags each facility has to hand over. */
function LoadReview({ loads }: { loads: DispatchLoad[] }) {
  const lines = loads.flatMap((load) => load.lines)
  const byFacility = new Map<string, number>()
  for (const { facility, bags } of lines) {
    byFacility.set(facility.name, (byFacility.get(facility.name) ?? 0) + bags)
  }

  return (
    <>
      <div className="overflow-hidden rounded-lg border text-sm md:hidden">
        <ul className="divide-y">
          {loads.map(({ lines: loadLines }) => {
            const [first] = loadLines
            if (!first) return null
            return (
              <li key={first.requisitionId} className="flex flex-col gap-2 p-3">
                <div className="flex flex-col">
                  <span className="font-medium">{first.farmer.name}</span>
                  <span className="text-xs text-muted-foreground">
                    Account {first.farmer.accountNumber} · {first.variety.name}
                  </span>
                </div>
                {loadLines.map((line) => (
                  <div key={line.id} className="flex items-baseline justify-between gap-3">
                    <span className="text-muted-foreground">
                      {line.facility.name} · {line.generation.name} · {line.seedSize.name}
                    </span>
                    <span className="shrink-0 font-secondary tabular-nums">
                      {formatNumber(line.bags)} bags
                    </span>
                  </div>
                ))}
              </li>
            )
          })}
        </ul>
        <p className="flex justify-between border-t bg-muted/50 p-3 font-semibold">
          <span>Total</span>
          <span className="font-secondary tabular-nums">{formatNumber(bagsOf(lines))} bags</span>
        </p>
      </div>
      <div className="hidden overflow-hidden rounded-lg border md:block">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              <TableHead className="px-4">Farmer</TableHead>
              <TableHead className="px-4">Variety</TableHead>
              <TableHead className="px-4">Facility</TableHead>
              <TableHead className="px-4">Generation</TableHead>
              <TableHead className="px-4">Seed size</TableHead>
              <TableHead className="px-4 text-right">Bags</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {lines.map((line, index) => {
              const isFirst = lines[index - 1]?.requisitionId !== line.requisitionId
              return (
                <TableRow key={line.id}>
                  <TableCell className="px-4">
                    {isFirst && (
                      <span className="flex flex-col">
                        <span className="font-medium">{line.farmer.name}</span>
                        <span className="text-xs text-muted-foreground">
                          Account {line.farmer.accountNumber}
                        </span>
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="px-4">{isFirst && line.variety.name}</TableCell>
                  <TableCell className="px-4">{line.facility.name}</TableCell>
                  <TableCell className="px-4">{line.generation.name}</TableCell>
                  <TableCell className="px-4 font-secondary tabular-nums">
                    {line.seedSize.name}
                  </TableCell>
                  <TableCell className="px-4 text-right font-secondary tabular-nums">
                    {formatNumber(line.bags)}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell colSpan={5} className="px-4 font-semibold">
                Total
              </TableCell>
              <TableCell className="px-4 text-right font-secondary font-semibold tabular-nums">
                {formatNumber(bagsOf(lines))}
              </TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </div>
      <p className="text-sm text-muted-foreground">
        Collect from{' '}
        {[...byFacility].map(([name, bags]) => `${name} (${formatNumber(bags)} bags)`).join(', ')}
      </p>
    </>
  )
}

/** Shown once both weights are in and make sense together. */
function NetWeight({ gross, tare, bags }: { gross: string; tare: string; bags: number }) {
  const net = Number(gross) - Number(tare)
  if (gross.trim() === '' || tare.trim() === '' || !(net >= 0)) return null
  const items = [
    { label: 'Net weight', value: `${formatNumber(Math.round(net * 100) / 100)} kg` },
    {
      label: 'Average per bag',
      value: `${formatNumber(Math.round((net / bags) * 100) / 100)} kg`,
    },
  ]
  return (
    <dl className="grid gap-3 sm:grid-cols-2" aria-live="polite">
      {items.map(({ label, value }) => (
        <div
          key={label}
          className="flex items-center justify-between gap-3 rounded-lg bg-muted/60 px-3 py-2 text-sm"
        >
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="font-secondary font-semibold tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
