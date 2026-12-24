import { z } from 'zod'
import { formatDate, formatNumber } from '@/lib/format'
import type { FacilityStock } from './api/types'

export const COLD_STORAGE_TABS = ['overview', 'stock', 'nikasi'] as const

/** A missing tab means the first one, which keeps plain links short. */
export const coldStorageSearchSchema = z.object({
  tab: z.enum(COLD_STORAGE_TABS).optional().catch(undefined),
})

export type ColdStorageSearch = z.infer<typeof coldStorageSearchSchema>

const bagsSchema = z
  .string()
  .trim()
  .min(1, 'Enter the number of bags')
  .regex(/^\d*$/, 'Bags must be a whole number')
  .refine((value) => value === '' || Number(value) > 0, 'Must be more than zero')
  .refine((value) => value.length <= 7, 'That is too many bags')

const stockFieldsSchema = z.object({
  facilityId: z.string().min(1, 'Choose a facility'),
  varietyId: z.string().min(1, 'Choose a variety'),
  seedSizeId: z.string().min(1, 'Choose a seed size'),
  generationId: z.string().min(1, 'Choose a generation'),
  initialBags: bagsSchema,
})

export type StockFormValues = z.infer<typeof stockFieldsSchema>

/**
 * `stocks` are the season's lines; each combination can be stored only once.
 * `editing` is the line being changed, or `null` for a new one.
 */
export const stockFormSchema = (
  stocks: ReadonlyArray<FacilityStock>,
  editing: FacilityStock | null,
) =>
  stockFieldsSchema.superRefine((values, context) => {
    if (editing && values.initialBags && Number(values.initialBags) < editing.removedBags) {
      context.addIssue({
        code: 'custom',
        path: ['initialBags'],
        message: `Cannot be less than the ${formatNumber(editing.removedBags)} bags already taken out`,
      })
    }
    const existing = stocks.find(
      (stock) =>
        stock.id !== editing?.id &&
        stock.facility.id === values.facilityId &&
        stock.variety.id === values.varietyId &&
        stock.seedSize.id === values.seedSizeId &&
        stock.generation.id === values.generationId,
    )
    if (!existing) return
    context.addIssue({
      code: 'custom',
      path: ['generationId'],
      message: `${existing.facility.name} already has this stock line, loaded with ${formatNumber(existing.initialBags)} bags`,
    })
  })

const nikasiFieldsSchema = z.object({
  facilityId: z.string().min(1, 'Choose a facility'),
  facilityStockId: z.string().min(1, 'Choose what to take out'),
  gatePassDate: z.iso.date('Enter the gate pass date'),
  bags: bagsSchema,
})

export type NikasiFormValues = z.infer<typeof nikasiFieldsSchema>

export const nikasiFormSchema = (
  stocks: ReadonlyArray<FacilityStock>,
  season: { startDate: string; endDate: string },
) =>
  nikasiFieldsSchema.superRefine((values, context) => {
    const { gatePassDate } = values
    if (gatePassDate && (gatePassDate < season.startDate || gatePassDate > season.endDate)) {
      context.addIssue({
        code: 'custom',
        path: ['gatePassDate'],
        message: `Must be between ${formatDate(season.startDate)} and ${formatDate(season.endDate)}`,
      })
    }
    const stock = stocks.find(({ id }) => id === values.facilityStockId)
    if (stock && Number(values.bags) > stock.currentBags) {
      context.addIssue({
        code: 'custom',
        path: ['bags'],
        message: `Only ${formatNumber(stock.currentBags)} bags are available on this line`,
      })
    }
  })
