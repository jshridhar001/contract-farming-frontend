import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import type { ComboboxFieldOption } from '@/features/farmers/components/combobox-field'

type FarmerPickerProps = {
  id: string
  label: string
  options: ReadonlyArray<ComboboxFieldOption>
  value: string
  onChange: (value: string) => void
  error?: string
  placeholder?: string
  emptyMessage?: string
}

export function FarmerPicker({
  id,
  label,
  options,
  value,
  onChange,
  error,
  placeholder = 'Search farmers',
  emptyMessage = 'No farmers match.',
}: FarmerPickerProps) {
  const selected = options.find((option) => option.value === value) ?? null
  const isInvalid = Boolean(error)

  return (
    <Field data-invalid={isInvalid}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Combobox
        items={options}
        value={selected}
        onValueChange={(option: ComboboxFieldOption | null) => onChange(option?.value ?? '')}
        itemToStringLabel={(option: ComboboxFieldOption) => option.label}
        isItemEqualToValue={(item: ComboboxFieldOption, next: ComboboxFieldOption) =>
          item.value === next.value
        }
      >
        <ComboboxInput
          id={id}
          className="w-full"
          placeholder={placeholder}
          aria-invalid={isInvalid}
        />
        <ComboboxContent>
          <ComboboxEmpty>{emptyMessage}</ComboboxEmpty>
          <ComboboxList>
            {(option: ComboboxFieldOption) => (
              <ComboboxItem key={option.value} value={option}>
                <div className="flex min-w-0 flex-col">
                  <span className="truncate">{option.label}</span>
                  {option.hint && (
                    <span className="truncate text-xs text-muted-foreground">{option.hint}</span>
                  )}
                </div>
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      {error && <FieldError errors={[{ message: error }]} />}
    </Field>
  )
}
