import { z } from 'zod'

export const SUMMARY_DIMENSIONS = ['farmer', 'family', 'variety', 'station'] as const
export type SummaryDimension = (typeof SUMMARY_DIMENSIONS)[number]

export const SUMMARY_UNITS = ['acres', 'bags'] as const
export type SummaryUnit = (typeof SUMMARY_UNITS)[number]

export const seedSupplySummarySearchSchema = z.object({
  by: z.enum(SUMMARY_DIMENSIONS).optional().catch(undefined),
  unit: z.enum(SUMMARY_UNITS).optional().catch(undefined),
})

export type SeedSupplySummarySearch = z.infer<typeof seedSupplySummarySearchSchema>
