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
import type { ContractFarmer } from '@/features/seed-contracts/api/types'
import { formatNumber } from '@/lib/format'
import { transferDetailsSchema, type TransferDetailsValues } from '../../schemas'
import type { ResolvedLine } from './transfer-form'

type DetailsStepProps = {
  season: Season
  fromFarmer: ContractFarmer
  toFarmer: ContractFarmer
  lines: ResolvedLine[]
  initialValues: TransferDetailsValues
  onValuesChange: (values: TransferDetailsValues) => void
  onBack: () => void
  error: string | null
  onSubmit: (values: TransferDetailsValues) => Promise<void>
}

export function DetailsStep({
  season,
  fromFarmer,
  toFarmer,
  lines,
  initialValues,
  onValuesChange,
  onBack,
  error,
  onSubmit,
}: DetailsStepProps) {
  const [defaultValues] = useState(initialValues)
  const totalBags = lines.reduce((sum, line) => sum + line.bags, 0)

  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: transferDetailsSchema(season) },
    listeners: { onChange: ({ formApi }) => onValuesChange(formApi.state.values) },
    onSubmit: ({ value }) => onSubmit(value),
  })

  const clearGrossWeightError = () => void form.validateField('grossWeightKg', 'change')

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onKeyDown={(event) => {
        if (event.key === 'Enter' && event.target instanceof HTMLInputElement) {
          event.preventDefault()
        }
      }}
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <FormSection icon={Package} title="Bags" description="Check who is sending what">
        <p className="text-sm">
          {fromFarmer.name} to {toFarmer.name}
        </p>
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50 hover:bg-muted/50">
                <TableHead className="px-4">Variety</TableHead>
                <TableHead className="px-4">Seed size</TableHead>
                <TableHead className="px-4">Generation</TableHead>
                <TableHead className="px-4 text-right">Bags</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lines.map((line) => (
                <TableRow key={`${line.variety.id}:${line.seedSize.id}:${line.generation.id}`}>
                  <TableCell className="px-4 font-medium">{line.variety.name}</TableCell>
                  <TableCell className="px-4 font-secondary tabular-nums">{line.seedSize.name}</TableCell>
                  <TableCell className="px-4">{line.generation.name}</TableCell>
                  <TableCell className="px-4 text-right font-secondary tabular-nums">
                    {formatNumber(line.bags)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell colSpan={3} className="px-4 font-semibold">
                  Total
                </TableCell>
                <TableCell className="px-4 text-right font-secondary font-semibold tabular-nums">
                  {formatNumber(totalBags)}
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </div>
        <Button type="button" variant="outline" size="sm" className="w-fit" onClick={onBack}>
          Edit farmers and bags
        </Button>
      </FormSection>

      <FormSection icon={Truck} title="Transport" description="When, where to and on which truck">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <form.AppField name="transferDate">
            {(field) => (
              <field.TextField
                label="Transfer date"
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
              <field.TextField label="Destination" placeholder="Village or town" autoComplete="off" />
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
          {([gross, tare]) => <NetWeight gross={gross} tare={tare} />}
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
          <AlertTitle>Could not create the transfer</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
        <Button type="button" variant="outline" onClick={onBack}>
          Back
        </Button>
        <form.AppForm>
          <form.SubmitButton pendingLabel="Saving…">Save transfer</form.SubmitButton>
        </form.AppForm>
      </div>
    </form>
  )
}

function NetWeight({ gross, tare }: { gross: string; tare: string }) {
  const net = Number(gross) - Number(tare)
  if (gross.trim() === '' || tare.trim() === '' || !(net >= 0)) return null
  return (
    <div
      className="flex items-center justify-between gap-3 rounded-lg bg-muted/60 px-3 py-2 text-sm"
      aria-live="polite"
    >
      <span className="text-muted-foreground">Net weight</span>
      <span className="font-secondary font-semibold tabular-nums">
        {formatNumber(Math.round(net * 100) / 100)} kg
      </span>
    </div>
  )
}
