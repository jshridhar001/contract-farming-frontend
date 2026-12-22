import type { ChangeEvent, ComponentProps, ReactNode } from 'react'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { useFieldContext } from './form-context'

type TextFieldProps = Omit<
  ComponentProps<typeof Input>,
  'id' | 'name' | 'value' | 'onChange' | 'onBlur'
> & {
  label: string
  description?: ReactNode
  labelAction?: ReactNode
  /** Shown inside the input before the value, e.g. a `+91` dialling code. */
  startAddon?: ReactNode
  /** Rewrites what is typed before it is stored, e.g. to keep digits only. */
  format?: (value: string) => string
}

export function TextField({
  label,
  description,
  labelAction,
  startAddon,
  format,
  ...inputProps
}: TextFieldProps) {
  const field = useFieldContext<string>()
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
  const controlProps = {
    id: field.name,
    name: field.name,
    value: field.state.value,
    onBlur: field.handleBlur,
    onChange: (event: ChangeEvent<HTMLInputElement>) =>
      field.handleChange(format ? format(event.target.value) : event.target.value),
    'aria-invalid': isInvalid,
    ...inputProps,
  }

  return (
    <Field data-invalid={isInvalid}>
      <div className="flex items-center justify-between gap-2">
        <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
        {labelAction}
      </div>
      {startAddon ? (
        <InputGroup>
          <InputGroupAddon>{startAddon}</InputGroupAddon>
          <InputGroupInput {...controlProps} />
        </InputGroup>
      ) : (
        <Input {...controlProps} />
      )}
      {description && <FieldDescription>{description}</FieldDescription>}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  )
}
