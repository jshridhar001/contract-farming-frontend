import { z } from 'zod'
import type { MasterParams, MasterResourceKey } from '../api/types'

/** Form state is all strings; `toPayload` converts numbers and empty optionals. */
export type FieldValues = Record<string, string>

type BaseField = {
  name: string
  label: string
  description?: string
  required?: boolean
  /** Shown but locked when editing; the API does not accept changes to it. */
  createOnly?: boolean
  /** Only narrows other pickers (e.g. state before district); never sent. */
  formOnly?: boolean
  defaultValue?: string
}

export type TextFieldDef = BaseField & {
  kind: 'text'
  placeholder?: string
  maxLength?: number
  uppercase?: boolean
  inputMode?: 'text' | 'numeric'
  pattern?: { regex: RegExp; message: string }
}

export type NumberFieldDef = BaseField & {
  kind: 'number'
  integer?: boolean
  /** Inclusive unless `exclusiveMin`. */
  min?: number
  exclusiveMin?: boolean
  max?: number
  placeholder?: string
}

export type OptionsFieldDef = BaseField & {
  kind: 'options'
  resource: MasterResourceKey
  /** Picker params from the other values; `null` while a required parent is still empty. */
  params?: (values: FieldValues) => MasterParams | null
  /** Fields whose change clears this one. */
  dependsOn?: ReadonlyArray<string>
  /** Shown while `params` returns `null`. */
  waitingMessage?: string
}

export type ChoiceFieldDef = BaseField & {
  kind: 'choice'
  choices: ReadonlyArray<{ value: string; label: string }>
}

export type FieldDef = TextFieldDef | NumberFieldDef | OptionsFieldDef | ChoiceFieldDef

const DECIMAL_PATTERN = /^-?\d+(\.\d{1,2})?$/
const INTEGER_PATTERN = /^-?\d+$/

function numberSchema(field: NumberFieldDef) {
  return z.string().superRefine((raw, ctx) => {
    const value = raw.trim()
    if (!value) {
      if (field.required) ctx.addIssue({ code: 'custom', message: `${field.label} is required` })
      return
    }
    if (!(field.integer ? INTEGER_PATTERN : DECIMAL_PATTERN).test(value)) {
      ctx.addIssue({
        code: 'custom',
        message: field.integer
          ? `${field.label} must be a whole number`
          : `${field.label} must be a number with at most 2 decimal places`,
      })
      return
    }
    const number = Number(value)
    if (field.min !== undefined) {
      const tooSmall = field.exclusiveMin ? number <= field.min : number < field.min
      if (tooSmall) {
        ctx.addIssue({
          code: 'custom',
          message: `${field.label} must be ${field.exclusiveMin ? 'more than' : 'at least'} ${field.min}`,
        })
      }
    }
    if (field.max !== undefined && number > field.max) {
      ctx.addIssue({ code: 'custom', message: `${field.label} must be at most ${field.max}` })
    }
  })
}

function textSchema(field: TextFieldDef) {
  return z.string().superRefine((raw, ctx) => {
    const value = raw.trim()
    if (!value) {
      if (field.required) ctx.addIssue({ code: 'custom', message: `${field.label} is required` })
      return
    }
    if (field.maxLength && value.length > field.maxLength) {
      ctx.addIssue({
        code: 'custom',
        message: `${field.label} must be at most ${field.maxLength} characters`,
      })
    }
    const normalised = field.uppercase ? value.toUpperCase() : value
    if (field.pattern && !field.pattern.regex.test(normalised)) {
      ctx.addIssue({ code: 'custom', message: field.pattern.message })
    }
  })
}

function fieldSchema(field: FieldDef) {
  switch (field.kind) {
    case 'text':
      return textSchema(field)
    case 'number':
      return numberSchema(field)
    case 'options':
    case 'choice':
      return field.required
        ? z.string().min(1, `Choose a ${field.label.toLowerCase()}`)
        : z.string()
  }
}

export function buildFormSchema(fields: ReadonlyArray<FieldDef>) {
  return z.object(Object.fromEntries(fields.map((field) => [field.name, fieldSchema(field)])))
}

export function emptyValues(fields: ReadonlyArray<FieldDef>): FieldValues {
  return Object.fromEntries(fields.map((field) => [field.name, field.defaultValue ?? '']))
}

function toApiValue(field: FieldDef, raw: string) {
  const value = raw.trim()
  if (!value) return field.required ? value : null
  if (field.kind === 'number') return Number(value)
  if (field.kind === 'text' && field.uppercase) return value.toUpperCase()
  return value
}

/**
 * Request body for create (`original` omitted) or update. Updates send only
 * changed, editable fields so the activity log records real changes.
 */
export function toPayload(
  fields: ReadonlyArray<FieldDef>,
  values: FieldValues,
  original?: FieldValues,
): Record<string, unknown> {
  const payload: Record<string, unknown> = {}
  for (const field of fields) {
    if (field.formOnly) continue
    if (original) {
      if (field.createOnly || original[field.name] === values[field.name]) continue
    }
    payload[field.name] = toApiValue(field, values[field.name] ?? '')
  }
  return payload
}

/** Every field that depends on `name`, directly or through another dependent. */
export function dependentsOf(fields: ReadonlyArray<FieldDef>, name: string): string[] {
  const result = new Set<string>()
  const queue = [name]
  while (queue.length > 0) {
    const current = queue.shift()
    for (const field of fields) {
      if (field.kind !== 'options' || !field.dependsOn?.includes(current ?? '')) continue
      if (result.has(field.name)) continue
      result.add(field.name)
      queue.push(field.name)
    }
  }
  return [...result]
}
