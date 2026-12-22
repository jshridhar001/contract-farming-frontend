import type { ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useFieldContext } from '@/components/form/form-context'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { masterOptionsQueryOptions } from '../api/masters.queries'
import type { MasterParams, MasterResourceKey } from '../api/types'

/** Base UI Select cannot hold an empty-string item, so "None" uses a sentinel. */
const NONE = '__none__'

type MasterOptionsFieldProps = {
  label: string
  resource: MasterResourceKey
  /** `null` while a parent field is still empty. */
  params: MasterParams | null
  required?: boolean
  disabled?: boolean
  description?: ReactNode
  waitingMessage?: string
  /** Label for the current value when it is no longer among the active options. */
  currentLabel?: string
}

export function MasterOptionsField({
  label,
  resource,
  params,
  required = false,
  disabled = false,
  description,
  waitingMessage,
  currentLabel,
}: MasterOptionsFieldProps) {
  const field = useFieldContext<string>()
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
  const isWaiting = params === null
  const { data = [], isPending, isError } = useQuery({
    ...masterOptionsQueryOptions(resource, params ?? {}),
    enabled: !isWaiting,
  })

  const value = field.state.value
  const options = data.map((option) => ({ value: option.id, label: option.name }))
  if (value && !options.some((option) => option.value === value) && currentLabel) {
    options.push({ value, label: `${currentLabel} (inactive)` })
  }
  const items = required ? options : [{ value: NONE, label: 'None' }, ...options]

  const noun = label.toLowerCase()
  const placeholder = isWaiting
    ? (waitingMessage ?? `Choose a ${noun}`)
    : isError
      ? `Could not load ${noun} options`
      : isPending
        ? 'Loading…'
        : options.length === 0
          ? `No active ${noun} options`
          : `Choose a ${noun}`

  return (
    <Field data-invalid={isInvalid}>
      <FieldLabel htmlFor={field.name}>
        {label}
        {!required && <span className="font-normal text-muted-foreground">(optional)</span>}
      </FieldLabel>
      <Select
        items={items}
        value={value || (required ? null : NONE)}
        disabled={disabled || isWaiting}
        onValueChange={(next) => {
          if (typeof next === 'string') field.handleChange(next === NONE ? '' : next)
        }}
        onOpenChange={(open) => {
          if (!open) field.handleBlur()
        }}
      >
        <SelectTrigger id={field.name} className="w-full" aria-invalid={isInvalid}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {description && <FieldDescription>{description}</FieldDescription>}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  )
}
