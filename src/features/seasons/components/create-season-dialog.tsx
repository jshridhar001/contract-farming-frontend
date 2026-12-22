import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { CalendarPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatDate } from '@/lib/format'
import {
  createSeasonMutationOptions,
  currentSeasonStartYear,
  seasonNameFor,
} from '../api/seasons.queries'

const YEARS_BEFORE = 2
const YEARS_AFTER = 3

/** Start years around the current season that do not have a season yet. */
function availableStartYears(existing: ReadonlySet<number>) {
  const current = currentSeasonStartYear()
  return Array.from({ length: YEARS_BEFORE + YEARS_AFTER + 1 }, (_, i) => current - YEARS_BEFORE + i)
    .filter((year) => !existing.has(year))
}

type CreateSeasonDialogProps = {
  open: boolean
  existingStartYears: ReadonlySet<number>
  onClose: () => void
  onCreated: (name: string) => void
}

export function CreateSeasonDialog({
  open,
  existingStartYears,
  onClose,
  onCreated,
}: CreateSeasonDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      <DialogContent className="sm:max-w-md">
        {open && (
          <CreateSeasonForm
            years={availableStartYears(existingStartYears)}
            onCreated={(name) => {
              onCreated(name)
              onClose()
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function CreateSeasonForm({
  years,
  onCreated,
}: {
  years: ReadonlyArray<number>
  onCreated: (name: string) => void
}) {
  const queryClient = useQueryClient()
  const create = useMutation(createSeasonMutationOptions(queryClient))
  const current = currentSeasonStartYear()
  const [startYear, setStartYear] = useState<number | undefined>(
    years.find((year) => year >= current) ?? years.at(-1),
  )

  const items = years.map((year) => ({ value: String(year), label: seasonNameFor(year) }))

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        if (startYear === undefined) return
        create.mutate(startYear, { onSuccess: (season) => onCreated(season.name) })
      }}
    >
      <DialogHeader>
        <DialogTitle>Add season</DialogTitle>
        <DialogDescription>
          A season runs from 1 July to 30 June. Seed rates, finance particulars and the task
          schedule are set up per season in Masters.
        </DialogDescription>
      </DialogHeader>

      {years.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Every season from {seasonNameFor(current - YEARS_BEFORE)} to{' '}
          {seasonNameFor(current + YEARS_AFTER)} already exists.
        </p>
      ) : (
        <Field>
          <FieldLabel htmlFor="season-start-year">Season</FieldLabel>
          <Select
            items={items}
            value={startYear === undefined ? null : String(startYear)}
            onValueChange={(value) => {
              if (typeof value === 'string') setStartYear(Number(value))
            }}
          >
            <SelectTrigger id="season-start-year" className="w-full">
              <SelectValue placeholder="Choose a season" />
            </SelectTrigger>
            <SelectContent>
              {items.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {startYear !== undefined && (
            <FieldDescription>
              {formatDate(`${startYear}-07-01`)} to {formatDate(`${startYear + 1}-06-30`)}
            </FieldDescription>
          )}
        </Field>
      )}

      <DialogFooter>
        <DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
        <Button type="submit" disabled={startYear === undefined || create.isPending}>
          <CalendarPlus aria-hidden />
          {create.isPending
            ? 'Creating…'
            : startYear === undefined
              ? 'Create season'
              : `Create season ${seasonNameFor(startYear)}`}
        </Button>
      </DialogFooter>
    </form>
  )
}
