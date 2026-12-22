import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from '@/components/ui/combobox'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { addToRosterMutationOptions } from '../api/farmers.mutations'
import { farmerOptionsQueryOptions } from '../api/farmers.queries'
import type { AddToRosterResult, FarmerOption } from '../api/types'

type AddToRosterDialogProps = {
  open: boolean
  season: Season
  /** Farmers already contracted this season; they are left out of the picker. */
  excludeFarmerIds: ReadonlySet<string>
  onClose: () => void
}

function describeResult(result: AddToRosterResult, seasonName: string) {
  const changed = result.added + result.reselected
  if (changed === 0) return `Everyone picked is already in season ${seasonName}`
  return `${changed} ${changed === 1 ? 'farmer' : 'farmers'} added to season ${seasonName}`
}

export function AddToRosterDialog({ open, season, excludeFarmerIds, onClose }: AddToRosterDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      <DialogContent className="sm:max-w-lg">
        {open && (
          <AddToRosterForm season={season} excludeFarmerIds={excludeFarmerIds} onDone={onClose} />
        )}
      </DialogContent>
    </Dialog>
  )
}

function AddToRosterForm({
  season,
  excludeFarmerIds,
  onDone,
}: Omit<AddToRosterDialogProps, 'open' | 'onClose'> & { onDone: () => void }) {
  const queryClient = useQueryClient()
  const anchor = useComboboxAnchor()
  const [selected, setSelected] = useState<FarmerOption[]>([])
  const [remarks, setRemarks] = useState('')
  const add = useMutation(addToRosterMutationOptions(queryClient))
  const { data = [], isPending } = useQuery(farmerOptionsQueryOptions())
  const options = data.filter((farmer) => !excludeFarmerIds.has(farmer.id))

  const submit = () => {
    if (selected.length === 0) return
    const trimmed = remarks.trim()
    add.mutate(
      {
        farmingSeasonId: season.id,
        farmerIds: selected.map((farmer) => farmer.id),
        ...(trimmed ? { remarks: trimmed } : {}),
      },
      {
        onSuccess: (result) => {
          toast.success(describeResult(result, season.name))
          onDone()
        },
      },
    )
  }

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <DialogHeader>
        <DialogTitle>Add farmers to season {season.name}</DialogTitle>
        <DialogDescription>
          Pick active farmers from the farmers master. Farmers withdrawn earlier this season are
          selected again.
        </DialogDescription>
      </DialogHeader>

      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="roster-farmers">Farmers</FieldLabel>
          <Combobox
            multiple
            items={options}
            value={selected}
            onValueChange={setSelected}
            itemToStringLabel={(farmer: FarmerOption) =>
              `${farmer.name} ${farmer.accountNumber} ${farmer.villageName}`
            }
            isItemEqualToValue={(item: FarmerOption, value: FarmerOption) => item.id === value.id}
          >
            <ComboboxChips ref={anchor} className="w-full">
              <ComboboxValue>
                {(values: FarmerOption[]) => (
                  <>
                    {values.map((farmer) => (
                      <ComboboxChip key={farmer.id}>{farmer.name}</ComboboxChip>
                    ))}
                    <ComboboxChipsInput
                      id="roster-farmers"
                      placeholder={
                        isPending
                          ? 'Loading farmers…'
                          : values.length > 0
                            ? ''
                            : 'Search by name, account or village'
                      }
                    />
                  </>
                )}
              </ComboboxValue>
            </ComboboxChips>
            <ComboboxContent anchor={anchor}>
              <ComboboxEmpty>
                {options.length === 0
                  ? 'Every active farmer is already in this season.'
                  : 'No farmers match.'}
              </ComboboxEmpty>
              <ComboboxList>
                {(farmer: FarmerOption) => (
                  <ComboboxItem key={farmer.id} value={farmer}>
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate">{farmer.name}</span>
                      <span className="truncate text-xs text-muted-foreground">
                        {farmer.accountNumber} · {farmer.villageName}
                      </span>
                    </div>
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
          <FieldDescription>
            Need someone new? Close this and use "Add farmer" to register them first.
          </FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="roster-remarks">
            Remarks <span className="font-normal text-muted-foreground">(optional)</span>
          </FieldLabel>
          <Textarea
            id="roster-remarks"
            value={remarks}
            maxLength={500}
            onChange={(event) => setRemarks(event.target.value)}
          />
        </Field>
      </FieldGroup>

      <DialogFooter>
        <DialogClose render={<Button variant="outline" type="button" />}>Cancel</DialogClose>
        <Button type="submit" disabled={selected.length === 0 || add.isPending}>
          {add.isPending
            ? 'Adding…'
            : selected.length > 1
              ? `Add ${selected.length} farmers`
              : 'Add farmer'}
        </Button>
      </DialogFooter>
    </form>
  )
}
