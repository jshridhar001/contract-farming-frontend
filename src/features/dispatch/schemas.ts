import { z } from 'zod'
import { formatDate } from '@/lib/format'

export const DISPATCH_TABS = ['overview', 'awaiting', 'entries'] as const

export const DISPATCH_VIEWS = ['trucks', 'lines'] as const
export type DispatchView = (typeof DISPATCH_VIEWS)[number]

export const DISPATCH_DIMENSIONS = ['farmer', 'family', 'variety', 'station'] as const
export type DispatchDimension = (typeof DISPATCH_DIMENSIONS)[number]

/** Every param is optional; a missing one means its first value, which keeps plain links short. */
export const dispatchSearchSchema = z.object({
  tab: z.enum(DISPATCH_TABS).optional().catch(undefined),
  view: z.enum(DISPATCH_VIEWS).optional().catch(undefined),
  by: z.enum(DISPATCH_DIMENSIONS).optional().catch(undefined),
})

export type DispatchSearch = z.infer<typeof dispatchSearchSchema>

const weightSchema = z
  .string()
  .trim()
  .regex(/^(\d{1,8}(\.\d{1,2})?)?$/, 'Enter a weight in kg with up to two decimals')

const detailsFieldsSchema = z.object({
  dispatchDate: z.iso.date('Enter the dispatch date'),
  truckNumber: z.string().trim().min(1, 'Enter the truck number'),
  toLocation: z.string().trim().min(1, 'Enter the destination'),
  driverMobileNumber: z
    .string()
    .trim()
    .regex(/^(\d{10})?$/, 'Mobile number must have 10 digits'),
  gatePassNumber: z.string().trim(),
  weightSlipNumber: z.string().trim(),
  grossWeightKg: weightSchema,
  tareWeightKg: weightSchema,
  remarks: z.string().trim().max(500, 'Remarks can have up to 500 characters'),
})

export type DispatchDetailsValues = z.infer<typeof detailsFieldsSchema>

export const dispatchDetailsSchema = (season: { startDate: string; endDate: string }) =>
  detailsFieldsSchema.superRefine(({ dispatchDate, grossWeightKg, tareWeightKg }, context) => {
    if (dispatchDate && (dispatchDate < season.startDate || dispatchDate > season.endDate)) {
      context.addIssue({
        code: 'custom',
        path: ['dispatchDate'],
        message: `Must be between ${formatDate(season.startDate)} and ${formatDate(season.endDate)}`,
      })
    }
    if (grossWeightKg && tareWeightKg && Number(grossWeightKg) < Number(tareWeightKg)) {
      context.addIssue({
        code: 'custom',
        path: ['grossWeightKg'],
        message: 'Cannot be less than the tare weight',
      })
    }
  })
