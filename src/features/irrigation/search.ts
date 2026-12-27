import { z } from 'zod'

export const IRRIGATION_TABS = ['overview', 'entries'] as const
export type IrrigationTab = (typeof IRRIGATION_TABS)[number]

export const IRRIGATION_DIMENSIONS = ['family', 'variety', 'station'] as const
export type IrrigationDimension = (typeof IRRIGATION_DIMENSIONS)[number]

/** Every param is optional; a missing one means its first value, which keeps plain links short. */
export const irrigationSearchSchema = z.object({
  tab: z.enum(IRRIGATION_TABS).optional().catch(undefined),
  by: z.enum(IRRIGATION_DIMENSIONS).optional().catch(undefined),
})

export type IrrigationSearch = z.infer<typeof irrigationSearchSchema>
