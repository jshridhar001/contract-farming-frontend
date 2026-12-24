import { z } from 'zod'

export const SEED_CONTRACT_TABS = ['overview', 'entries'] as const
export type SeedContractTab = (typeof SEED_CONTRACT_TABS)[number]

export const CONTRACT_UNITS = ['acres', 'bags'] as const
export type ContractUnitParam = (typeof CONTRACT_UNITS)[number]

export const SUMMARY_DIMENSIONS = ['farmer', 'variety', 'station'] as const
export type SummaryDimension = (typeof SUMMARY_DIMENSIONS)[number]

/** Every param is optional; a missing one means its default, which keeps plain links short. */
export const seedContractsSearchSchema = z.object({
  tab: z.enum(SEED_CONTRACT_TABS).optional().catch(undefined),
  unit: z.enum(CONTRACT_UNITS).optional().catch(undefined),
  by: z.enum(SUMMARY_DIMENSIONS).optional().catch(undefined),
  then: z.enum(SUMMARY_DIMENSIONS).optional().catch(undefined),
})

export type SeedContractsSearch = z.infer<typeof seedContractsSearchSchema>

/** Lets a contract say "no size" explicitly, since an empty select cannot be re-picked. */
export const NO_SEED_SIZE = 'none'

const MAX_QUANTITY = 99_999_999

const contractFieldsSchema = z.object({
  unit: z.enum(['ACRES', 'BAGS']),
  farmerId: z.string().min(1, 'Choose a farmer'),
  varietyId: z.string().min(1, 'Choose a variety'),
  seedSizeId: z.string(),
  quantity: z.string().trim(),
  contractDate: z.iso.date('Enter the contract date'),
})

export type ContractFormValues = z.infer<typeof contractFieldsSchema>

/** `editing` is the contract being changed, or `null` for a new one. */
export const contractFormSchema = (editing: { requested: number } | null) =>
  contractFieldsSchema.superRefine((values, context) => {
    const isBags = values.unit === 'BAGS'

    const pattern = isBags ? /^\d+$/ : /^\d+(\.\d{1,2})?$/
    const quantity = Number(values.quantity)
    let message: string | null = null
    if (values.quantity === '') message = isBags ? 'Enter the number of bags' : 'Enter the acres'
    else if (!pattern.test(values.quantity)) {
      message = isBags ? 'Bags must be a whole number' : 'Acres can have up to two decimals'
    } else if (quantity <= 0) message = 'Must be more than zero'
    else if (quantity > MAX_QUANTITY) message = 'This number is too large'
    else if (editing && quantity < editing.requested) {
      message = `Cannot be less than the ${editing.requested} ${isBags ? 'bags' : 'acres'} already requested`
    }

    if (message) context.addIssue({ code: 'custom', path: ['quantity'], message })

    // Changing the variety clears the size, which must not quietly remove it from the contract.
    if (editing && values.seedSizeId === '') {
      context.addIssue({
        code: 'custom',
        path: ['seedSizeId'],
        message: 'Choose a seed size, or "No seed size"',
      })
    }
  })
