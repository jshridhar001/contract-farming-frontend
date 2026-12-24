import { z } from 'zod'
import type { FarmerField } from './api/types'
import { getFieldSurvey } from './lib/field-survey'

const MAX_ACRES = 99_999_999.99

const fieldFieldsSchema = z.object({
  farmerId: z.string().min(1, 'Choose a farmer'),
  name: z.string().trim().min(1, 'Enter the field name'),
  acres: z.string().trim(),
  geoLocation: z.string().trim(),
  assignedOfficerId: z.string().min(1, 'Choose a field officer'),
})

export type FieldFormValues = z.infer<typeof fieldFieldsSchema>

export const EMPTY_FIELD_FORM: FieldFormValues = {
  farmerId: '',
  name: '',
  acres: '',
  geoLocation: '',
  assignedOfficerId: '',
}

/**
 * `fields` are the season's parcels; a farmer cannot reuse a name that season.
 * `editing` is the field being changed, or `null` for a new one.
 */
export const fieldFormSchema = (fields: ReadonlyArray<FarmerField>, editing: FarmerField | null) =>
  fieldFieldsSchema.superRefine((values, context) => {
    const pattern = /^\d+(\.\d{1,2})?$/
    const acres = Number(values.acres)
    let message: string | null = null
    if (values.acres === '') message = 'Enter the acres'
    else if (!pattern.test(values.acres)) message = 'Acres can have up to two decimals'
    else if (acres <= 0) message = 'Must be more than zero'
    else if (acres > MAX_ACRES) message = 'This number is too large'
    if (message) context.addIssue({ code: 'custom', path: ['acres'], message })

    const farmerId = editing?.farmer.id ?? values.farmerId
    const taken = fields.some(
      (field) =>
        field.id !== editing?.id &&
        field.farmer.id === farmerId &&
        field.name.trim().toLowerCase() === values.name.trim().toLowerCase(),
    )
    if (taken) {
      context.addIssue({
        code: 'custom',
        path: ['name'],
        message: 'This farmer already has a field with that name this season',
      })
    }

    if (values.geoLocation !== '') {
      const survey = getFieldSurvey(values.geoLocation)
      if (!survey || survey.acres <= 0) {
        context.addIssue({
          code: 'custom',
          path: ['geoLocation'],
          message: 'Upload a valid KML or KMZ plot boundary',
        })
      }
    }
  })
