import { z } from 'zod'
import type { FarmerField } from '@/features/fields/api/types'
import type { Season } from '@/features/seasons/api/seasons.queries'
import type { FieldIrrigation } from './api/types'

const CYCLE_PATTERN = /^[1-9]\d*$/

const irrigationFieldsSchema = z.object({
  fieldId: z.string().min(1, 'Choose a field'),
  cycleNumber: z.string().trim(),
  startDate: z.string(),
  endDate: z.string(),
  remarks: z.string().trim(),
  mediaUrls: z.array(z.string()),
})

export type IrrigationFormValues = z.infer<typeof irrigationFieldsSchema>

export const EMPTY_IRRIGATION_FORM: IrrigationFormValues = {
  fieldId: '',
  cycleNumber: '',
  startDate: '',
  endDate: '',
  remarks: '',
  mediaUrls: [],
}

/**
 * `fields` are the season's parcels. `irrigations` are the cycles already recorded.
 * `editing` is the irrigation being changed, or `null` for a new one.
 */
export const irrigationFormSchema = (
  season: Season,
  fields: ReadonlyArray<FarmerField>,
  irrigations: ReadonlyArray<FieldIrrigation>,
  editing: FieldIrrigation | null,
) =>
  irrigationFieldsSchema.superRefine((values, context) => {
    const fieldId = editing?.field.id ?? values.fieldId
    const field = fields.find((entry) => entry.id === fieldId) ?? null
    if (!field) {
      context.addIssue({
        code: 'custom',
        path: ['fieldId'],
        message: 'Choose a field from this season',
      })
    }

    let cycleMessage: string | null = null
    if (values.cycleNumber === '') cycleMessage = 'Enter the cycle number'
    else if (!CYCLE_PATTERN.test(values.cycleNumber)) {
      cycleMessage = 'Cycle must be a whole number greater than 0'
    } else if (
      irrigations.some(
        (row) =>
          row.field.id === fieldId &&
          row.cycleNumber === Number(values.cycleNumber) &&
          row.id !== editing?.id,
      )
    ) {
      cycleMessage = 'This cycle is already recorded on the field'
    }
    if (cycleMessage) {
      context.addIssue({ code: 'custom', path: ['cycleNumber'], message: cycleMessage })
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

    if (values.remarks.length > 500) {
      context.addIssue({
        code: 'custom',
        path: ['remarks'],
        message: 'Remarks are too long',
      })
    }
  })
