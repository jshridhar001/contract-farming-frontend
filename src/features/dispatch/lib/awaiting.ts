import type { SeedRequisition } from '@/features/seed-requisitions/api/types'
import type { SeedDispatch } from '../api/types'
import { requisitionProgress, type RequisitionProgress } from './overview'
import type { SizeOption } from './dispatchable'
import { EMPTY_FILTERS } from '@/features/seed-contracts/lib/filters'

export type AwaitingLot = RequisitionProgress & {
  delivered: number
  inTransit: number
  fulfillmentPercent: number
  isOverdue: boolean
}

const roundPercent = (approved: number, sent: number) => {
  if (approved <= 0) return 0
  return Math.min(100, Math.round((sent / approved) * 100))
}

export function awaitingLots(
  requisitions: ReadonlyArray<SeedRequisition>,
  dispatches: ReadonlyArray<SeedDispatch>,
  sizes: ReadonlyArray<SizeOption>,
  today: string,
): AwaitingLot[] {
  return requisitionProgress(
    requisitions.filter(({ status }) => status === 'APPROVED'),
    dispatches,
    sizes,
    EMPTY_FILTERS,
  )
    .map((row) => {
      const sent = row.quantity.delivered + row.quantity.inTransit
      return {
        ...row,
        delivered: row.quantity.delivered,
        inTransit: row.quantity.inTransit,
        fulfillmentPercent: roundPercent(row.quantity.approved, sent),
        isOverdue: row.quantity.remaining > 0 && row.requisition.requestedDeliveryDate < today,
      }
    })
    .sort((left, right) => {
      const byDate = left.requisition.requestedDeliveryDate.localeCompare(
        right.requisition.requestedDeliveryDate,
      )
      if (byDate !== 0) return byDate
      return left.requisition.farmer.name.localeCompare(right.requisition.farmer.name)
    })
}

export const isWaitingLot = (lot: AwaitingLot) => lot.quantity.remaining > 0
