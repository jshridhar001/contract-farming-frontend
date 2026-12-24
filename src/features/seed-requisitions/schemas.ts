import { z } from 'zod'
import type { SeedContract } from '@/features/seed-contracts/api/types'

export const SEED_REQUISITION_TABS = ['overview', 'entries'] as const

export const REQUISITION_UNITS = ['acres', 'bags'] as const
export type RequisitionUnitParam = (typeof REQUISITION_UNITS)[number]

export const OVERVIEW_DIMENSIONS = ['farmer', 'variety', 'station'] as const
export type OverviewDimension = (typeof OVERVIEW_DIMENSIONS)[number]

/** Every param is optional; a missing one means its first value, which keeps plain links short. */
export const seedRequisitionsSearchSchema = z.object({
  tab: z.enum(SEED_REQUISITION_TABS).optional().catch(undefined),
  unit: z.enum(REQUISITION_UNITS).optional().catch(undefined),
  by: z.enum(OVERVIEW_DIMENSIONS).optional().catch(undefined),
})

export type SeedRequisitionsSearch = z.infer<typeof seedRequisitionsSearchSchema>

const requisitionFieldsSchema = z.object({
  farmerId: z.string().min(1, 'Choose a farmer'),
  contractId: z.string().min(1, 'Choose a contract'),
  quantity: z.string().trim(),
  requisitionDate: z.iso.date('Enter the requisition date'),
  requestedDeliveryDate: z.iso.date('Enter the delivery date'),
  remarks: z.string().trim().max(500, 'Remarks can have up to 500 characters'),
})

export type RequisitionFormValues = z.infer<typeof requisitionFieldsSchema>

/** `contracts` are the ones on offer; the chosen one decides the unit and the most allowed. */
export const requisitionFormSchema = (
  contracts: ReadonlyArray<Pick<SeedContract, 'id' | 'unit' | 'remaining'>>,
) =>
  requisitionFieldsSchema.superRefine((values, context) => {
    const { requisitionDate, requestedDeliveryDate } = values
    if (requisitionDate && requestedDeliveryDate && requestedDeliveryDate < requisitionDate) {
      context.addIssue({
        code: 'custom',
        path: ['requestedDeliveryDate'],
        message: 'Cannot be before the requisition date',
      })
    }

    const contract = contracts.find(({ id }) => id === values.contractId)
    if (!contract) return
    const isBags = contract.unit === 'BAGS'
    const pattern = isBags ? /^\d+$/ : /^\d+(\.\d{1,2})?$/
    const quantity = Number(values.quantity)
    let message: string | null = null
    if (values.quantity === '') message = isBags ? 'Enter the number of bags' : 'Enter the acres'
    else if (!pattern.test(values.quantity)) {
      message = isBags ? 'Bags must be a whole number' : 'Acres can have up to two decimals'
    } else if (quantity <= 0) message = 'Must be more than zero'
    else if (quantity > contract.remaining) {
      message = `Only ${contract.remaining} ${isBags ? 'bags' : 'acres'} remain on this contract`
    }

    if (message) context.addIssue({ code: 'custom', path: ['quantity'], message })
  })
