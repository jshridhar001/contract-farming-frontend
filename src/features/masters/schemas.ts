import { z } from 'zod'
import { MASTER_RESOURCES } from './api/types'

export const MASTER_TABS = [...MASTER_RESOURCES, 'task-schedule'] as const

export type MasterTabKey = (typeof MASTER_TABS)[number]

export const DEFAULT_MASTER_TAB: MasterTabKey = 'varieties'

/** `tab` is optional so `/admin/masters` links need no search params. */
export const mastersSearchSchema = z.object({
  tab: z.enum(MASTER_TABS).optional().catch(undefined),
})

export type MastersSearch = z.infer<typeof mastersSearchSchema>

/** The key is upper-cased on submit, so lower-case input is accepted here. */
export const taskScheduleSchema = z.object({
  key: z
    .string()
    .trim()
    .min(1, 'Enter a schedule key')
    .max(100, 'Key must be at most 100 characters')
    .regex(/^[A-Za-z][A-Za-z0-9_]*$/, 'Use letters, digits and underscores, starting with a letter'),
  days: z
    .string()
    .trim()
    .regex(/^\d+$/, 'Days must be a whole number')
    .refine((value) => Number(value) >= 1 && Number(value) <= 366, 'Days must be from 1 to 366'),
})

export type TaskScheduleValues = z.infer<typeof taskScheduleSchema>
