import type { ReactNode } from 'react'
import { DatePickerInput } from '@/components/ui/date-picker-input'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { formatDateOnlyString, parseDateOnlyString } from '@/lib/date-only'
import { useFieldContext } from './form-context'

type DateFieldProps = {
  label: string
  description?: ReactNode
  placeholder?: string
  disabled?: boolean
  min?: string
  max?: string
}

export function DateField({
  label,
  description,
  placeholder,
  disabled,
  min,
  max,
}: DateFieldProps) {
  const field = useFieldContext<string>()
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid

  return (
    <Field data-invalid={isInvalid} data-disabled={disabled || undefined}>
      <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
      <DatePickerInput
        id={field.name}
        name={field.name}
        value={parseDateOnlyString(field.state.value)}
        onChange={(date) => field.handleChange(date ? formatDateOnlyString(date) : '')}
        onBlur={field.handleBlur}
        disabled={disabled}
        min={min || undefined}
        max={max || undefined}
        placeholder={placeholder}
        aria-invalid={isInvalid}
      />
      {description && <FieldDescription>{description}</FieldDescription>}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  )
}
