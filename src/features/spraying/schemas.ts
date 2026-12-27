import { z } from 'zod'
import type { Season } from '@/features/seasons/api/seasons.queries'
import {
  AFTER_SPRAY,
  CONTACT_KINDS,
  FOLLOW_UP_REASONS,
  FOLLOW_UP_RESULTS,
  LATE_BLIGHT_SEEN,
} from './api/types'

const DECIMAL_PATTERN = /^\d+(\.\d{1,2})?$/

function inSeason(season: Season, value: string) {
  return value >= season.startDate && value <= season.endDate
}

export const sprayDoneFormSchema = (season: Season, acresPlanted: number) =>
  z
    .object({
      sprayDate: z.string(),
      chemical: z.string().min(1, 'Choose a chemical'),
      dosePerAcre: z.string().trim(),
      secondChemical: z.string(),
      secondDosePerAcre: z.string().trim(),
      waterPerAcre: z.string().trim(),
      sticker: z.string(),
      acresSprayed: z.string().trim(),
      lateBlightSeen: z.enum(LATE_BLIGHT_SEEN),
      mediaUrls: z.array(z.string()),
    })
    .superRefine((values, context) => {
      if (values.sprayDate === '') {
        context.addIssue({ code: 'custom', path: ['sprayDate'], message: 'Enter the spray date' })
      } else if (!inSeason(season, values.sprayDate)) {
        context.addIssue({
          code: 'custom',
          path: ['sprayDate'],
          message: 'Spray date must fall in this season',
        })
      }

      if (values.dosePerAcre === '') {
        context.addIssue({ code: 'custom', path: ['dosePerAcre'], message: 'Enter the dose per acre' })
      }

      if (values.secondChemical !== 'None' && values.secondChemical !== '') {
        if (values.secondDosePerAcre === '') {
          context.addIssue({
            code: 'custom',
            path: ['secondDosePerAcre'],
            message: 'Enter the second dose per acre',
          })
        }
      }

      if (values.waterPerAcre === '') {
        context.addIssue({
          code: 'custom',
          path: ['waterPerAcre'],
          message: 'Enter the water per acre',
        })
      }

      if (values.acresSprayed === '') {
        context.addIssue({
          code: 'custom',
          path: ['acresSprayed'],
          message: 'Enter the acres sprayed',
        })
      } else if (!DECIMAL_PATTERN.test(values.acresSprayed) || Number(values.acresSprayed) <= 0) {
        context.addIssue({
          code: 'custom',
          path: ['acresSprayed'],
          message: 'Acres sprayed must be greater than 0',
        })
      } else if (Number(values.acresSprayed) > acresPlanted) {
        context.addIssue({
          code: 'custom',
          path: ['acresSprayed'],
          message: `Cannot spray more than the ${acresPlanted} acres planted`,
        })
      }

      if (values.mediaUrls.length === 0) {
        context.addIssue({
          code: 'custom',
          path: ['mediaUrls'],
          message: 'Add a photo of the spray',
        })
      }
    })

export type SprayDoneFormValues = z.infer<ReturnType<typeof sprayDoneFormSchema>>

export const EMPTY_SPRAY_DONE_FORM: SprayDoneFormValues = {
  sprayDate: '',
  chemical: 'M-45',
  dosePerAcre: '800 g',
  secondChemical: 'None',
  secondDosePerAcre: '',
  waterPerAcre: '150 L',
  sticker: 'Satkar',
  acresSprayed: '',
  lateBlightSeen: 'NONE',
  mediaUrls: [],
}

export const followUpFormSchema = (season: Season) =>
  z
    .object({
      contactDate: z.string(),
      contactKind: z.enum(CONTACT_KINDS),
      result: z.enum(FOLLOW_UP_RESULTS),
      reason: z.union([z.enum(FOLLOW_UP_REASONS), z.literal('')]),
      newSprayDate: z.string(),
    })
    .superRefine((values, context) => {
      if (values.contactDate === '') {
        context.addIssue({
          code: 'custom',
          path: ['contactDate'],
          message: 'Enter the contact date',
        })
      } else if (!inSeason(season, values.contactDate)) {
        context.addIssue({
          code: 'custom',
          path: ['contactDate'],
          message: 'Contact date must fall in this season',
        })
      }

      if (values.result === 'NOT_DONE') {
        if (values.reason === '') {
          context.addIssue({ code: 'custom', path: ['reason'], message: 'Choose a reason' })
        }
        if (values.newSprayDate === '') {
          context.addIssue({
            code: 'custom',
            path: ['newSprayDate'],
            message: 'Enter the new spray date',
          })
        } else if (!inSeason(season, values.newSprayDate)) {
          context.addIssue({
            code: 'custom',
            path: ['newSprayDate'],
            message: 'New spray date must fall in this season',
          })
        }
      }
    })

export type FollowUpFormValues = z.infer<ReturnType<typeof followUpFormSchema>>

export const EMPTY_FOLLOW_UP_FORM: FollowUpFormValues = {
  contactDate: '',
  contactKind: 'CALL',
  result: 'NOT_DONE',
  reason: 'RAIN',
  newSprayDate: '',
}

export const sprayVisitFormSchema = (season: Season) =>
  z
    .object({
      visitDate: z.string(),
      lateBlightSeen: z.enum(LATE_BLIGHT_SEEN),
      afterSpray: z.enum(AFTER_SPRAY),
      mediaUrls: z.array(z.string()),
    })
    .superRefine((values, context) => {
      if (values.visitDate === '') {
        context.addIssue({ code: 'custom', path: ['visitDate'], message: 'Enter the visit date' })
      } else if (!inSeason(season, values.visitDate)) {
        context.addIssue({
          code: 'custom',
          path: ['visitDate'],
          message: 'Visit date must fall in this season',
        })
      }
      if (values.mediaUrls.length === 0) {
        context.addIssue({
          code: 'custom',
          path: ['mediaUrls'],
          message: 'Add a photo of the field',
        })
      }
    })

export type SprayVisitFormValues = z.infer<ReturnType<typeof sprayVisitFormSchema>>

export const EMPTY_SPRAY_VISIT_FORM: SprayVisitFormValues = {
  visitDate: '',
  lateBlightSeen: 'FEW_PLANTS',
  afterSpray: 'CONTROLLED',
  mediaUrls: [],
}
