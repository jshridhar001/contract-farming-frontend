import { z } from 'zod'
import type { FieldPlantation } from '@/features/plantations/api/types'
import type { Season } from '@/features/seasons/api/seasons.queries'
import type { FieldRouging } from './api/types'

const COUNT_PATTERN = /^\d+(\.\d{1,2})?$/

const rougingFieldsSchema = z.object({
  plantationId: z.string().min(1, 'Choose a plantation'),
  startDate: z.string(),
  endDate: z.string(),
  virusInfectedPlantsRemoved: z.string().trim(),
  offVarietyPlantsRemoved: z.string().trim(),
  remarks: z.string().trim(),
  mediaUrls: z.array(z.string()),
})

export type RougingFormValues = z.infer<typeof rougingFieldsSchema>

export const EMPTY_ROUGING_FORM: RougingFormValues = {
  plantationId: '',
  startDate: '',
  endDate: '',
  virusInfectedPlantsRemoved: '',
  offVarietyPlantsRemoved: '',
  remarks: '',
  mediaUrls: [],
}

function countIssue(value: string, label: string) {
  if (value === '') return null
  if (!COUNT_PATTERN.test(value)) return `${label} can have up to two decimals`
  if (Number(value) < 0) return `${label} cannot be negative`
  return null
}

/**
 * `plantations` are the season's sowings. `editing` is the rouging being changed, or `null` for a new one.
 */
export const rougingFormSchema = (
  season: Season,
  plantations: ReadonlyArray<FieldPlantation>,
  editing: FieldRouging | null,
) =>
  rougingFieldsSchema.superRefine((values, context) => {
    const plantationId = editing?.plantation.id ?? values.plantationId
    const plantation = plantations.find((entry) => entry.id === plantationId) ?? null
    if (!plantation) {
      context.addIssue({
        code: 'custom',
        path: ['plantationId'],
        message: 'Choose a plantation from this season',
      })
    }

    if (values.startDate === '') {
      context.addIssue({ code: 'custom', path: ['startDate'], message: 'Enter the start date' })
    } else if (values.startDate < season.startDate || values.startDate > season.endDate) {
      context.addIssue({
        code: 'custom',
        path: ['startDate'],
        message: 'Start date must fall in this season',
      })
    }

    if (values.endDate === '') {
      context.addIssue({ code: 'custom', path: ['endDate'], message: 'Enter the end date' })
    } else if (values.endDate < season.startDate || values.endDate > season.endDate) {
      context.addIssue({
        code: 'custom',
        path: ['endDate'],
        message: 'End date must fall in this season',
      })
    } else if (values.startDate !== '' && values.endDate < values.startDate) {
      context.addIssue({
        code: 'custom',
        path: ['endDate'],
        message: 'End date must be on or after the start date',
      })
    }

    const virusMessage = countIssue(values.virusInfectedPlantsRemoved, 'Virus-infected plants')
    if (virusMessage) {
      context.addIssue({
        code: 'custom',
        path: ['virusInfectedPlantsRemoved'],
        message: virusMessage,
      })
    }

    const offVarietyMessage = countIssue(values.offVarietyPlantsRemoved, 'Off-variety plants')
    if (offVarietyMessage) {
      context.addIssue({
        code: 'custom',
        path: ['offVarietyPlantsRemoved'],
        message: offVarietyMessage,
      })
    }

    if (values.remarks.length > 500) {
      context.addIssue({
        code: 'custom',
        path: ['remarks'],
        message: 'Remarks are too long',
      })
    }
  })

export function optionalCount(value: string) {
  return value.trim() === '' ? null : Number(value)
}
