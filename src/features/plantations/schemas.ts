import { z } from 'zod'
import type { FarmerField } from '@/features/fields/api/types'
import type { VarietySeedSize } from '@/features/masters/api/types'
import type { FieldPlantation } from './api/types'

const ACRES_PATTERN = /^\d+(\.\d{1,2})?$/
const BAGS_PATTERN = /^\d+$/

const plantationFieldsSchema = z.object({
  fieldId: z.string().min(1, 'Choose a field'),
  varietyId: z.string().min(1, 'Choose a variety'),
  seedSizeId: z.string().min(1, 'Choose a seed size'),
  bags: z.string().trim(),
  acresPlanted: z.string().trim(),
  startDate: z.string(),
  endDate: z.string(),
  remarks: z.string().trim(),
  mediaUrls: z.array(z.string()),
})

export type PlantationFormValues = z.infer<typeof plantationFieldsSchema>

export const EMPTY_PLANTATION_FORM: PlantationFormValues = {
  fieldId: '',
  varietyId: '',
  seedSizeId: '',
  bags: '',
  acresPlanted: '',
  startDate: '',
  endDate: '',
  remarks: '',
  mediaUrls: [],
}

/**
 * `fields` are the season's parcels. `sizes` are the variety–size pairs offered this season.
 * `editing` is the plantation being changed, or `null` for a new one.
 */
export const plantationFormSchema = (
  fields: ReadonlyArray<FarmerField>,
  sizes: ReadonlyArray<VarietySeedSize>,
  editing: FieldPlantation | null,
) =>
  plantationFieldsSchema.superRefine((values, context) => {
    const fieldId = editing?.field.id ?? values.fieldId
    const field = fields.find((entry) => entry.id === fieldId) ?? null
    if (!field) {
      context.addIssue({
        code: 'custom',
        path: ['fieldId'],
        message: 'Choose a field from this season',
      })
    }

    const offered = sizes.some(
      (entry) =>
        entry.isActive &&
        entry.varietyId === values.varietyId &&
        entry.seedSizeId === values.seedSizeId,
    )
    const keepsCurrent =
      editing !== null &&
      editing.variety.id === values.varietyId &&
      editing.seedSize.id === values.seedSizeId
    if (values.varietyId && values.seedSizeId && !offered && !keepsCurrent) {
      context.addIssue({
        code: 'custom',
        path: ['seedSizeId'],
        message: 'Choose a seed size offered for this variety this season',
      })
    }

    const bags = Number(values.bags)
    let bagsMessage: string | null = null
    if (values.bags === '') bagsMessage = 'Enter the bags'
    else if (!BAGS_PATTERN.test(values.bags)) bagsMessage = 'Bags must be a whole number'
    else if (bags <= 0) bagsMessage = 'Must be more than zero'
    if (bagsMessage) context.addIssue({ code: 'custom', path: ['bags'], message: bagsMessage })

    const acres = Number(values.acresPlanted)
    let acresMessage: string | null = null
    if (values.acresPlanted === '') acresMessage = 'Enter the acres planted'
    else if (!ACRES_PATTERN.test(values.acresPlanted)) {
      acresMessage = 'Acres can have up to two decimals'
    } else if (acres <= 0) acresMessage = 'Must be more than zero'
    else if (field && acres > field.acres) {
      acresMessage = `Cannot exceed the field’s ${field.acres} acres`
    }
    if (acresMessage) {
      context.addIssue({ code: 'custom', path: ['acresPlanted'], message: acresMessage })
    }

    if (values.startDate === '') {
      context.addIssue({ code: 'custom', path: ['startDate'], message: 'Enter the start date' })
    }
    if (values.endDate !== '' && values.startDate !== '' && values.endDate < values.startDate) {
      context.addIssue({
        code: 'custom',
        path: ['endDate'],
        message: 'End date must be on or after the start date',
      })
    }
  })
