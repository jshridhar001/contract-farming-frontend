import type { ReactNode } from 'react'
import { useFieldContext } from '@/components/form/form-context'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'

export type ComboboxFieldOption = {
  value: string
  label: string
  /** Second line in the list, e.g. the station a village belongs to. */
  hint?: string | undefined
}

type ComboboxFieldProps = {
  label: string
  options: ReadonlyArray<ComboboxFieldOption>
  placeholder?: string
  emptyMessage?: string
  description?: ReactNode
  disabled?: boolean
}

/** Searchable single picker for long lists; the field value is the option's `value`. */
export function ComboboxField({
  label,
  options,
  placeholder,
  emptyMessage = 'No matches.',
  description,
  disabled = false,
}: ComboboxFieldProps) {
  const field = useFieldContext<string>()
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
  const selected = options.find((option) => option.value === field.state.value) ?? null

  return (
    <Field data-invalid={isInvalid}>
      <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
      <Combobox
        items={options}
        value={selected}
        disabled={disabled}
        onValueChange={(option: ComboboxFieldOption | null) => field.handleChange(option?.value ?? '')}
        itemToStringLabel={(option: ComboboxFieldOption) => option.label}
        isItemEqualToValue={(item: ComboboxFieldOption, value: ComboboxFieldOption) =>
          item.value === value.value
        }
      >
        <ComboboxInput
          id={field.name}
          className="w-full"
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={isInvalid}
          onBlur={field.handleBlur}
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
      {description && <FieldDescription>{description}</FieldDescription>}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  )
}
