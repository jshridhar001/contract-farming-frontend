"use client"

import { CalendarIcon } from 'lucide-react'
import * as React from 'react'

import { Calendar } from '@/components/ui/calendar'
import { FieldLabel } from '@/components/ui/field'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { isDateInRange, parseDate, parseDateOnlyString } from '@/lib/date-only'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'

function formatPickerDisplay(date: Date | undefined) {
  if (!date) return ''
  return formatDate(date)
}

export type DatePickerInputProps = {
  id?: string
  name?: string
  label?: string
  placeholder?: string
  value?: Date | undefined
  onChange?: (date: Date | undefined) => void
  onBlur?: () => void
  disabled?: boolean
  className?: string
  portalContainer?: HTMLElement | null
  min?: string
  max?: string
  'aria-invalid'?: boolean
  'aria-label'?: string
}

export function DatePickerInput({
  id = 'date',
  name,
  label,
  placeholder = '01.06.2025',
  value,
  onChange,
  onBlur,
  disabled,
  className,
  portalContainer,
  min,
  max,
  'aria-invalid': ariaInvalid,
  'aria-label': ariaLabel,
}: DatePickerInputProps) {
  const [open, setOpen] = React.useState(false)
  const [month, setMonth] = React.useState<Date | undefined>(value)
  const [draft, setDraft] = React.useState<string | null>(null)
  const displayValue = draft ?? formatPickerDisplay(value)
  const minDate = min ? parseDateOnlyString(min) : undefined
  const maxDate = max ? parseDateOnlyString(max) : undefined
  const disabledDays = [
    ...(minDate ? [{ before: minDate }] : []),
    ...(maxDate ? [{ after: maxDate }] : []),
  ]

  const commitDate = (nextDate: Date | undefined) => {
    if (nextDate && !isDateInRange(nextDate, min, max)) return false
    onChange?.(nextDate)
    if (nextDate) setMonth(nextDate)
    return true
  }

  return (
    <div className={cn('flex w-full min-w-0 flex-col gap-2', className)}>
      {label ? <FieldLabel htmlFor={id}>{label}</FieldLabel> : null}
      <InputGroup>
        <InputGroupInput
          id={id}
          name={name}
          value={displayValue}
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={ariaInvalid}
          aria-label={ariaLabel}
          autoComplete="off"
          onBlur={() => {
            if (draft !== null) {
              const trimmed = draft.trim()
              if (trimmed === '') {
                onChange?.(undefined)
              } else {
                const nextDate = parseDate(trimmed)
                if (nextDate) commitDate(nextDate)
              }
            }
            setDraft(null)
            onBlur?.()
          }}
          onChange={(event) => {
            const nextText = event.target.value
            setDraft(nextText)
            if (nextText.trim() === '') {
              onChange?.(undefined)
              return
            }
            const nextDate = parseDate(nextText)
            if (nextDate && commitDate(nextDate)) {
              setDraft(null)
              setMonth(nextDate)
            }
          }}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') {
              event.preventDefault()
              setOpen(true)
            }
          }}
        />
        <InputGroupAddon align="inline-end">
          <Popover
            open={open}
            onOpenChange={(nextOpen) => {
              setOpen(nextOpen)
              if (nextOpen) setMonth(value ?? minDate ?? new Date())
            }}
          >
            <PopoverTrigger
              render={
                <InputGroupButton
                  id={`${id}-picker`}
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Select date"
                  disabled={disabled}
                />
              }
            >
              <CalendarIcon />
              <span className="sr-only">Select date</span>
            </PopoverTrigger>
            <PopoverContent
              container={portalContainer}
              className="w-auto overflow-hidden p-0"
              align="end"
              alignOffset={-8}
              sideOffset={10}
            >
              <Calendar
                mode="single"
                selected={value}
                month={month ?? value}
                onMonthChange={setMonth}
                startMonth={minDate}
                endMonth={maxDate}
                disabled={disabledDays.length > 0 ? disabledDays : undefined}
                onSelect={(date) => {
                  if (!date) return
                  if (!commitDate(date)) return
                  setDraft(null)
                  setOpen(false)
                }}
              />
            </PopoverContent>
          </Popover>
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}
