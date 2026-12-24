import { z } from 'zod'

export const PLANTATION_TABS = ['entries', 'overview'] as const
export type PlantationTab = (typeof PLANTATION_TABS)[number]

export const PLANTATION_UNITS = ['bags', 'acres'] as const
export type PlantationUnit = (typeof PLANTATION_UNITS)[number]

export const PLANTATION_DIMENSIONS = ['farmer', 'family', 'station', 'variety', 'size'] as const
export type PlantationDimension = (typeof PLANTATION_DIMENSIONS)[number]

/** Every param is optional; a missing one means its first value, which keeps plain links short. */
export const plantationSearchSchema = z.object({
  tab: z.enum(PLANTATION_TABS).optional().catch(undefined),
  unit: z.enum(PLANTATION_UNITS).optional().catch(undefined),
  by: z.enum(PLANTATION_DIMENSIONS).optional().catch(undefined),
})

export type PlantationSearch = z.infer<typeof plantationSearchSchema>
