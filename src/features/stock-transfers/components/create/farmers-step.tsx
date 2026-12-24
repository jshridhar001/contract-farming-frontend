import { Plus, Trash2, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { FormSection } from '@/features/farmers/components/farmer-form-section'
import type { RosterEntry } from '@/features/farmers/api/types'
import type { VarietySeedSize } from '@/features/masters/api/types'
import { OptionSelect } from '@/features/seed-contracts/components/summary-filters-bar'
import type { NamedRecord } from '@/features/seed-contracts/api/types'
import { formatNumber } from '@/lib/format'
import {
  emptyLine,
  type DraftLine,
  type TransferMasters,
} from '../../lib/draft'
import { FarmerPicker } from './farmer-picker'

type FarmersStepProps = {
  season: string
  roster: RosterEntry[]
  masters: TransferMasters
  fromFarmerId: string
  toFarmerId: string
  lines: DraftLine[]
  errors: Record<string, string>
  onFromFarmerId: (id: string) => void
  onToFarmerId: (id: string) => void
  onLinesChange: (lines: DraftLine[]) => void
  onNext: () => void
}

const varietiesOf = (sizes: VarietySeedSize[]): NamedRecord[] =>
  [...new Map(sizes.filter((row) => row.isActive).map((row) => [row.varietyId, row.variety])).values()].sort(
    (left, right) => left.name.localeCompare(right.name),
  )

export function FarmersStep({
  season,
  roster,
  masters,
  fromFarmerId,
  toFarmerId,
  lines,
  errors,
  onFromFarmerId,
  onToFarmerId,
  onLinesChange,
  onNext,
}: FarmersStepProps) {
  const farmerOptions = roster
    .filter((entry) => entry.status === 'SELECTED')
    .map(({ farmer }) => ({
      value: farmer.id,
      label: farmer.name,
      hint: `${farmer.accountNumber} · ${farmer.station.name}`,
    }))
  const varieties = varietiesOf(masters.sizes)
  const totalBags = lines.reduce((sum, line) => sum + (Number(line.bags) || 0), 0)

  const updateLine = (key: string, patch: Partial<DraftLine>) =>
    onLinesChange(lines.map((line) => (line.key === key ? { ...line, ...patch } : line)))

  return (
    <div className="flex flex-col gap-4">
      <FormSection icon={Users} title="Farmers" description="Both farmers must be on this season’s roster">
        <div className="grid gap-4 sm:grid-cols-2">
          <FarmerPicker
            id="fromFarmerId"
            label="Source farmer"
            options={farmerOptions}
            value={fromFarmerId}
            onChange={onFromFarmerId}
            error={errors.fromFarmerId}
            emptyMessage={`No farmers on the roster for season ${season}.`}
          />
          <FarmerPicker
            id="toFarmerId"
            label="Destination farmer"
            options={farmerOptions.filter((option) => option.value !== fromFarmerId)}
            value={toFarmerId}
            onChange={onToFarmerId}
            error={errors.toFarmerId}
            emptyMessage={`No farmers on the roster for season ${season}.`}
          />
        </div>
      </FormSection>

      <FormSection
        icon={Plus}
        title="Bags"
        description="Variety, seed size, generation and how many bags move"
      >
        <div className="flex flex-col gap-3">
          {lines.map((line, index) => {
            const sizeOptions = masters.sizes
              .filter((row) => row.isActive && row.varietyId === line.varietyId)
              .map((row) => ({ value: row.seedSizeId, label: row.seedSize.name }))
            return (
              <div
                key={line.key}
                className="grid gap-3 rounded-lg border p-3 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_8rem_auto]"
              >
                <Field data-invalid={Boolean(errors[`line-${line.key}-variety`])}>
                  <FieldLabel>Variety</FieldLabel>
                  <OptionSelect
                    label={`Variety for line ${index + 1}`}
                    options={[{ value: '', label: 'Choose variety' }, ...varieties.map((item) => ({ value: item.id, label: item.name }))]}
                    value={line.varietyId}
                    onChange={(varietyId) =>
                      updateLine(line.key, { varietyId, seedSizeId: '' })
                    }
                  />
                  {errors[`line-${line.key}-variety`] && (
                    <FieldError errors={[{ message: errors[`line-${line.key}-variety`] }]} />
                  )}
                </Field>
                <Field data-invalid={Boolean(errors[`line-${line.key}-size`])}>
                  <FieldLabel>Seed size</FieldLabel>
                  <OptionSelect
                    label={`Seed size for line ${index + 1}`}
                    options={[{ value: '', label: 'Choose size' }, ...sizeOptions]}
                    value={line.seedSizeId}
                    onChange={(seedSizeId) => updateLine(line.key, { seedSizeId })}
                  />
                  {errors[`line-${line.key}-size`] && (
                    <FieldError errors={[{ message: errors[`line-${line.key}-size`] }]} />
                  )}
                </Field>
                <Field data-invalid={Boolean(errors[`line-${line.key}-generation`])}>
                  <FieldLabel>Generation</FieldLabel>
                  <OptionSelect
                    label={`Generation for line ${index + 1}`}
                    options={[
                      { value: '', label: 'Choose generation' },
                      ...masters.generations.map((item) => ({ value: item.id, label: item.name })),
                    ]}
                    value={line.generationId}
                    onChange={(generationId) => updateLine(line.key, { generationId })}
                  />
                  {errors[`line-${line.key}-generation`] && (
                    <FieldError errors={[{ message: errors[`line-${line.key}-generation`] }]} />
                  )}
                </Field>
                <Field data-invalid={Boolean(errors[`line-${line.key}-bags`])}>
                  <FieldLabel htmlFor={`bags-${line.key}`}>Bags</FieldLabel>
                  <Input
                    id={`bags-${line.key}`}
                    inputMode="numeric"
                    className="tabular-nums"
                    value={line.bags}
                    onChange={(event) =>
                      updateLine(line.key, { bags: event.target.value.replace(/\D/g, '') })
                    }
                  />
                  {errors[`line-${line.key}-bags`] && (
                    <FieldError errors={[{ message: errors[`line-${line.key}-bags`] }]} />
                  )}
                </Field>
                <div className="flex items-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={lines.length === 1}
                    aria-label={`Remove line ${index + 1}`}
                    onClick={() => onLinesChange(lines.filter((item) => item.key !== line.key))}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
        {errors.lines && <p className="text-sm text-destructive">{errors.lines}</p>}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Button type="button" variant="outline" onClick={() => onLinesChange([...lines, emptyLine()])}>
            <Plus data-icon="inline-start" />
            Add line
          </Button>
          <p className="text-sm text-muted-foreground">
            {formatNumber(totalBags)} bags on {formatNumber(lines.length)}{' '}
            {lines.length === 1 ? 'line' : 'lines'}
          </p>
        </div>
      </FormSection>

      <div className="flex justify-end">
        <Button type="button" onClick={onNext}>
          Next
        </Button>
      </div>
    </div>
  )
}
