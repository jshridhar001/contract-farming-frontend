import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { formatDate, formatDecimal, formatNumber } from '@/lib/format'
import type { SeedDispatchLine } from '../../api/types'
import {
  checkDrafts,
  isComplete,
  sizesFor,
  type DispatchableRequisition,
  type DispatchMasters,
  type LineCheck,
  type LineDraft,
} from '../../lib/dispatchable'

type QuantitySheetProps = {
  /** `null` while closed. */
  requisition: DispatchableRequisition | null
  /** What is already on the truck for it. */
  lines: SeedDispatchLine[]
  masters: DispatchMasters
  /** The facility used last, or blank. */
  defaultFacilityId: string
  onConfirm: (lines: SeedDispatchLine[]) => void
  onRemove: () => void
  onClose: () => void
}

export function QuantitySheet({ requisition, onClose, ...panelProps }: QuantitySheetProps) {
  return (
    <Sheet
      open={requisition !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <SheetContent
        side="right"
        className="gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-xl"
      >
        {requisition && (
          <QuantityPanel
            key={requisition.id}
            requisition={requisition}
            onClose={onClose}
            {...panelProps}
          />
        )}
      </SheetContent>
    </Sheet>
  )
}

const toDraft = (line: SeedDispatchLine): LineDraft => ({
  key: line.id,
  facilityId: line.facility.id,
  generationId: line.generation.id,
  seedSizeId: line.seedSize.id,
  bags: String(line.bags),
})

function QuantityPanel({
  requisition,
  lines,
  masters,
  defaultFacilityId,
  onConfirm,
  onRemove,
  onClose,
}: Omit<QuantitySheetProps, 'requisition'> & { requisition: DispatchableRequisition }) {
  const isAcres = requisition.unit === 'ACRES'
  const { facilities, generations } = masters
  const sizes = sizesFor(requisition, masters.sizes)

  /** Fills in the most bags that fit, which is only known once the size gives a rate. */
  const suggestBags = (drafts: LineDraft[], key: string) => {
    if (!isAcres) return drafts
    const { maxBags } = checkDrafts(requisition, drafts, sizes).lines[
      drafts.findIndex((draft) => draft.key === key)
    ]
    return drafts.map((draft) =>
      draft.key === key ? { ...draft, bags: maxBags ? String(maxBags) : '' } : draft,
    )
  }

  const blankDraft = (): LineDraft => ({
    key: crypto.randomUUID(),
    facilityId: facilities.length === 1 ? facilities[0].id : defaultFacilityId,
    generationId: '',
    seedSizeId: '',
    bags: '',
  })

  const [drafts, setDrafts] = useState<LineDraft[]>(() => {
    if (lines.length > 0) return lines.map(toDraft)
    const own = sizes.find(({ id }) => id === requisition.seedSize?.id)
    const first = { ...blankDraft(), seedSizeId: own?.id ?? '' }
    return own ? suggestBags([first], first.key) : [first]
  })
  const check = checkDrafts(requisition, drafts, sizes)

  const patch = (key: string, change: Partial<LineDraft>) =>
    setDrafts((current) =>
      current.map((draft) => (draft.key === key ? { ...draft, ...change } : draft)),
    )

  const quantity = (value: number) => (isAcres ? formatDecimal(value) : formatNumber(value))
  const unitLabel = isAcres ? 'acres' : 'bags'

  const submit = () => {
    if (check.problem) return
    const byId = <T extends { id: string }>(records: T[], id: string) =>
      records.find((record) => record.id === id)
    onConfirm(
      drafts.flatMap((draft) => {
        const facility = byId(facilities, draft.facilityId)
        const generation = byId(generations, draft.generationId)
        const size = byId(sizes, draft.seedSizeId)
        if (!facility || !generation || !size) return []
        return [
          {
            id: draft.key,
            requisitionId: requisition.id,
            unit: requisition.unit,
            farmer: requisition.farmer,
            variety: requisition.variety,
            seedSize: { id: size.id, name: size.name },
            generation,
            facility,
            bags: Number(draft.bags),
            bagsPerAcre: size.bagsPerAcre,
          },
        ]
      }),
    )
  }

  return (
    <form
      noValidate
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <SheetHeader className="border-b pr-12">
        <SheetTitle>{requisition.farmer.name}</SheetTitle>
        <SheetDescription>
          Account {requisition.farmer.accountNumber} · {requisition.variety.name}
          {requisition.seedSize && ` ${requisition.seedSize.name}`} · Delivery{' '}
          {formatDate(requisition.requestedDeliveryDate)}
        </SheetDescription>
        {requisition.remarks && <p className="text-sm">{requisition.remarks}</p>}
      </SheetHeader>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-muted/30 p-4">
        <dl className="grid grid-cols-3 gap-3 rounded-xl border bg-card p-4" aria-live="polite">
          {[
            { label: 'Remaining', value: `${quantity(requisition.remaining)} ${unitLabel}` },
            { label: 'On this truck', value: `${formatNumber(check.totalBags)} bags` },
            { label: 'Left after', value: `${quantity(check.left)} ${unitLabel}` },
          ].map(({ label, value }) => (
            <div key={label} className="flex min-w-0 flex-col gap-0.5">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="font-secondary font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>

        {drafts.map((draft, index) => (
          <LineEditor
            key={draft.key}
            number={index + 1}
            draft={draft}
            check={check.lines[index]}
            isAcres={isAcres}
            facilities={facilities}
            generations={generations}
            sizes={sizes}
            onChange={(change) => patch(draft.key, change)}
            onSizeChange={(seedSizeId) =>
              setDrafts((current) =>
                suggestBags(
                  current.map((row) => (row.key === draft.key ? { ...row, seedSizeId } : row)),
                  draft.key,
                ),
              )
            }
            onRemove={
              drafts.length > 1
                ? () => setDrafts((current) => current.filter(({ key }) => key !== draft.key))
                : undefined
            }
          />
        ))}

        <Button
          variant="outline"
          className="w-fit"
          disabled={!drafts.every(isComplete) || check.left <= 0}
          onClick={() => setDrafts((current) => [...current, blankDraft()])}
        >
          <Plus data-icon="inline-start" />
          Add another line
        </Button>
      </div>

      <SheetFooter className="mt-0 border-t">
        {check.problem && (
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {check.problem}
          </p>
        )}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          {lines.length > 0 ? (
            <Button variant="outline" onClick={onRemove}>
              Remove from truck
            </Button>
          ) : (
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
          )}
          <Button type="submit" disabled={check.problem !== null}>
            Confirm quantities
          </Button>
        </div>
      </SheetFooter>
    </form>
  )
}

type LineEditorProps = DispatchMasters & {
  number: number
  draft: LineDraft
  check: LineCheck
  isAcres: boolean
  onChange: (change: Partial<LineDraft>) => void
  onSizeChange: (seedSizeId: string) => void
  /** Omit for the only line. */
  onRemove: (() => void) | undefined
}

function LineEditor({
  number,
  draft,
  check,
  isAcres,
  facilities,
  generations,
  sizes,
  onChange,
  onSizeChange,
  onRemove,
}: LineEditorProps) {
  const { bagsPerAcre, maxBags, isDuplicate, isMissingRate, isOver } = check
  const bagsId = `line-${draft.key}-bags`

  return (
    <fieldset className="flex flex-col gap-4 rounded-xl border bg-card p-4">
      <div className="flex min-h-7 items-center justify-between gap-2">
        <h3 className="text-sm font-medium">Line {number}</h3>
        {onRemove && (
          <Button
            variant="ghost"
            size="icon-sm"
            title="Remove line"
            aria-label={`Remove line ${number}`}
            onClick={onRemove}
          >
            <Trash2 />
          </Button>
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <LineSelect
          id={`line-${draft.key}-facility`}
          label="From facility"
          placeholder="Choose a facility"
          options={facilities.map(({ id, name }) => ({ value: id, label: name }))}
          value={draft.facilityId}
          isInvalid={isDuplicate}
          onChange={(facilityId) => onChange({ facilityId })}
        />
        <LineSelect
          id={`line-${draft.key}-generation`}
          label="Generation"
          placeholder="Choose a generation"
          options={generations.map(({ id, name }) => ({ value: id, label: name }))}
          value={draft.generationId}
          isInvalid={isDuplicate}
          onChange={(generationId) => onChange({ generationId })}
        />
        <LineSelect
          id={`line-${draft.key}-size`}
          label="Seed size"
          placeholder={sizes.length > 0 ? 'Choose a seed size' : 'No sizes for this variety'}
          options={sizes.map(({ id, name }) => ({ value: id, label: name }))}
          value={draft.seedSizeId}
          isInvalid={isDuplicate || isMissingRate}
          error={isMissingRate ? 'This size has no bags per acre rate' : undefined}
          onChange={onSizeChange}
        />
        <Field data-invalid={isOver}>
          <FieldLabel htmlFor={bagsId}>Bags</FieldLabel>
          <Input
            id={bagsId}
            inputMode="numeric"
            autoComplete="off"
            placeholder="0"
            className="tabular-nums"
            aria-invalid={isOver}
            value={draft.bags}
            onChange={(event) =>
              onChange({ bags: event.target.value.replace(/\D/g, '').slice(0, 6) })
            }
          />
          {isOver && maxBags !== null && (
            <FieldError>At most {formatNumber(maxBags)} bags fit here</FieldError>
          )}
        </Field>
      </div>
      {isDuplicate && (
        <FieldError>Another line has the same facility, generation and seed size</FieldError>
      )}
      {isAcres && bagsPerAcre !== null && maxBags !== null && (
        <p className="text-xs text-muted-foreground tabular-nums">
          {formatNumber(bagsPerAcre)} bags per acre, so up to {formatNumber(maxBags)} bags on this
          line
        </p>
      )}
    </fieldset>
  )
}

function LineSelect({
  id,
  label,
  placeholder,
  options,
  value,
  isInvalid,
  error,
  onChange,
}: {
  id: string
  label: string
  placeholder: string
  options: ReadonlyArray<{ value: string; label: string }>
  value: string
  isInvalid: boolean
  error?: string | undefined
  onChange: (value: string) => void
}) {
  return (
    <Field data-invalid={isInvalid}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select
        items={options}
        value={value}
        disabled={options.length === 0}
        onValueChange={(next) => {
          if (typeof next === 'string') onChange(next)
        }}
      >
        <SelectTrigger id={id} className="w-full" aria-invalid={isInvalid}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && <FieldError>{error}</FieldError>}
    </Field>
  )
}
