import { z } from 'zod'

export const ROUGING_TABS = ['overview', 'entries'] as const
export type RougingTab = (typeof ROUGING_TABS)[number]

export const ROUGING_DIMENSIONS = ['family', 'variety', 'station'] as const
export type RougingDimension = (typeof ROUGING_DIMENSIONS)[number]

/** Every param is optional; a missing one means its first value, which keeps plain links short. */
export const rougingSearchSchema = z.object({
  tab: z.enum(ROUGING_TABS).optional().catch(undefined),
  by: z.enum(ROUGING_DIMENSIONS).optional().catch(undefined),
})

export type RougingSearch = z.infer<typeof rougingSearchSchema>
