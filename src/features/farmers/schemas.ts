import { z } from 'zod'

export const FARMER_TABS = ['contracted', 'master'] as const

export type FarmerTab = (typeof FARMER_TABS)[number]

export const DEFAULT_FARMER_TAB: FarmerTab = 'contracted'

/** `tab` is optional so `/admin/farmers` links need no search params. */
export const farmersSearchSchema = z.object({
  tab: z.enum(FARMER_TABS).optional().catch(undefined),
})

export type FarmersSearch = z.infer<typeof farmersSearchSchema>

const requiredText = (message: string, max = 100) =>
  z
    .string()
    .trim()
    .min(1, message)
    .max(max, `Must be at most ${max} characters`)

/** Mirrors the API rules; inputs are strings so blank optional fields stay empty. */
const farmerFieldsSchema = z.object({
  name: requiredText('Enter the farmer’s name'),
  accountNumber: requiredText('Enter an account number', 30),
  mobileNumber: z
    .string()
    .trim()
    .regex(/^[0-9]{10}$/, 'Mobile number must be 10 digits'),
  aadharNumber: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || /^[0-9]{12}$/.test(value.replace(/\s/g, '')),
      'Aadhaar number must be 12 digits',
    ),
  panNumber: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(value.toUpperCase()),
      'PAN must look like ABCDE1234F',
    ),
  bankName: requiredText('Enter the bank name'),
  bankAccountNumber: z
    .string()
    .trim()
    .regex(/^[0-9]{9,18}$/, 'Bank account number must be 9 to 18 digits'),
  ifscCode: z
    .string()
    .trim()
    .refine(
      (value) => /^[A-Z]{4}0[A-Z0-9]{6}$/.test(value.toUpperCase()),
      'IFSC code must look like SBIN0001234',
    ),
  villageId: z.string().min(1, 'Choose a village'),
  stationId: z.string().min(1, 'Choose a station'),
  /** `keep` is the edit form's starting point: the farmer stays in their family. */
  familyMode: z.enum(['keep', 'new', 'existing']),
  familyName: z.string().trim().max(100, 'Must be at most 100 characters'),
  familyId: z.string(),
  addToSeason: z.boolean(),
})

/** A blank new-family name falls back to the farmer's name. */
export const farmerFormSchema = farmerFieldsSchema.superRefine((values, context) => {
  if (values.familyMode === 'existing' && values.familyId === '') {
    context.addIssue({ code: 'custom', path: ['familyId'], message: 'Choose a family' })
  }
})

export type FarmerFormValues = z.infer<typeof farmerFieldsSchema>
