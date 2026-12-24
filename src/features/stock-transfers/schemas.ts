import { z } from 'zod'
import { formatDate } from '@/lib/format'

export const TRANSFER_TABS = ['overview', 'report', 'entries'] as const
export type TransferTab = (typeof TRANSFER_TABS)[number]

export const TRANSFER_DIMENSIONS = [
  'fromFarmer',
  'toFarmer',
  'variety',
  'seedSize',
  'destination',
  'station',
] as const
export type TransferDimension = (typeof TRANSFER_DIMENSIONS)[number]

export const TRANSFER_DIMENSION_LABELS: Record<TransferDimension, string> = {
  fromFarmer: 'Source farmer',
  toFarmer: 'Destination farmer',
  variety: 'Variety',
  seedSize: 'Seed size',
  destination: 'Destination',
  station: 'Station',
}

export const TRANSFER_DIMENSION_FILES: Record<TransferDimension, string> = {
  fromFarmer: 'from-farmer',
  toFarmer: 'to-farmer',
  variety: 'variety',
  seedSize: 'seed-size',
  destination: 'destination',
  station: 'station',
}

/** Every param is optional; a missing one means its first value, which keeps plain links short. */
export const stockTransferSearchSchema = z.object({
  tab: z.enum(TRANSFER_TABS).optional().catch(undefined),
  by: z.enum(TRANSFER_DIMENSIONS).optional().catch(undefined),
})

export type StockTransferSearch = z.infer<typeof stockTransferSearchSchema>

export const transferFarmersSchema = z
  .object({
    fromFarmerId: z.string().min(1, 'Choose the source farmer'),
    toFarmerId: z.string().min(1, 'Choose the destination farmer'),
  })
  .superRefine(({ fromFarmerId, toFarmerId }, context) => {
    if (fromFarmerId && toFarmerId && fromFarmerId === toFarmerId) {
      context.addIssue({
        code: 'custom',
        path: ['toFarmerId'],
        message: 'Choose a different farmer',
      })
    }
  })

export type TransferFarmersValues = z.infer<typeof transferFarmersSchema>

const weightSchema = z
  .string()
  .trim()
  .regex(/^(\d{1,8}(\.\d{1,2})?)?$/, 'Enter a weight in kg with up to two decimals')

const detailsFieldsSchema = z.object({
  transferDate: z.iso.date('Enter the transfer date'),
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

export type TransferDetailsValues = z.infer<typeof detailsFieldsSchema>

export const transferDetailsSchema = (season: { startDate: string; endDate: string }) =>
  detailsFieldsSchema.superRefine(({ transferDate, grossWeightKg, tareWeightKg }, context) => {
    if (transferDate && (transferDate < season.startDate || transferDate > season.endDate)) {
      context.addIssue({
        code: 'custom',
        path: ['transferDate'],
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
