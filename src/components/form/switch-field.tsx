import type { ReactNode } from 'react'
import { Field, FieldContent, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Switch } from '@/components/ui/switch'
import { useFieldContext } from './form-context'

type SwitchFieldProps = {
  label: string
  description?: ReactNode
  disabled?: boolean
}

export function SwitchField({ label, description, disabled = false }: SwitchFieldProps) {
  const field = useFieldContext<boolean>()

  return (
    <Field orientation="horizontal">
      <FieldContent>
        <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
        {description && <FieldDescription>{description}</FieldDescription>}
      </FieldContent>
      <Switch
        id={field.name}
        name={field.name}
        checked={field.state.value}
        disabled={disabled}
        onCheckedChange={(checked) => field.handleChange(checked)}
        onBlur={field.handleBlur}
      />
    </Field>
  )
}
