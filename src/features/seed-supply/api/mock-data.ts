import { isoDaysFromToday } from '@/lib/mock'

export type RequisitionStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

export type Requisition = {
  id: string
  number: string
  farmer: string
  variety: string
  seedSize: string
  kind: 'ACRE' | 'BAG'
  /** Acres for acre requisitions, bags for bag requisitions. */
  quantity: number
  deliveryDate: string
  status: RequisitionStatus
}

export type StockLine = {
  id: string
  facility: string
  variety: string
  seedSize: string
  generation: string
  initialBags: number
  removedBags: number
  currentBags: number
}

export type DispatchInTransit = {
  id: string
  gatePassNumber: string
  truckNumber: string
  farmers: number
  bags: number
  dispatchedAt: string
}

export type SeedSupplyDashboard = {
  season: string
  stats: {
    pendingRequisitions: number
    pendingBags: number
    bagsInStorage: number
    trucksInTransit: number
    transfersThisWeek: number
  }
  requisitions: Requisition[]
  stock: StockLine[]
  inTransit: DispatchInTransit[]
}

const stockLine = (
  id: string,
  facility: string,
  variety: string,
  seedSize: string,
  generation: string,
  initialBags: number,
  removedBags: number,
): StockLine => ({
  id,
  facility,
  variety,
  seedSize,
  generation,
  initialBags,
  removedBags,
  currentBags: initialBags - removedBags,
})

export function buildSeedSupplyDashboard(season: string): SeedSupplyDashboard {
  const requisitions: Requisition[] = [
    { id: 'r1', number: 'REQ-0391', farmer: 'Harjit Singh', variety: 'Kufri Jyoti', seedSize: '45-50', kind: 'BAG', quantity: 120, deliveryDate: isoDaysFromToday(2), status: 'PENDING' },
    { id: 'r2', number: 'REQ-0390', farmer: 'Baldev Singh', variety: 'Kufri Pukhraj', seedSize: '35-45', kind: 'ACRE', quantity: 8.5, deliveryDate: isoDaysFromToday(3), status: 'PENDING' },
    { id: 'r3', number: 'REQ-0389', farmer: 'Kuldeep Singh', variety: 'Kufri Jyoti', seedSize: '50-55', kind: 'BAG', quantity: 80, deliveryDate: isoDaysFromToday(3), status: 'PENDING' },
    { id: 'r4', number: 'REQ-0388', farmer: 'Manpreet Kaur', variety: 'Santana', seedSize: '45-50', kind: 'ACRE', quantity: 12, deliveryDate: isoDaysFromToday(4), status: 'APPROVED' },
    { id: 'r5', number: 'REQ-0387', farmer: 'Jaspal Singh', variety: 'Kufri Jyoti', seedSize: '35-45', kind: 'BAG', quantity: 60, deliveryDate: isoDaysFromToday(5), status: 'PENDING' },
    { id: 'r6', number: 'REQ-0386', farmer: 'Sukhwinder Singh', variety: 'Kufri Pukhraj', seedSize: '45-50', kind: 'BAG', quantity: 150, deliveryDate: isoDaysFromToday(6), status: 'REJECTED' },
    { id: 'r7', number: 'REQ-0385', farmer: 'Gurdev Singh', variety: 'Santana', seedSize: '50-55', kind: 'ACRE', quantity: 5.25, deliveryDate: isoDaysFromToday(7), status: 'PENDING' },
  ]

  return {
    season,
    stats: {
      pendingRequisitions: requisitions.filter((r) => r.status === 'PENDING').length,
      pendingBags: 1_240,
      bagsInStorage: 18_460,
      trucksInTransit: 4,
      transfersThisWeek: 9,
    },
    requisitions,
    stock: [
      stockLine('s1', 'Jalandhar Cold Store', 'Kufri Jyoti', '45-50', 'G2', 8_000, 5_820),
      stockLine('s2', 'Jalandhar Cold Store', 'Kufri Jyoti', '35-45', 'G2', 4_500, 3_960),
      stockLine('s3', 'Hoshiarpur Cold Store', 'Kufri Pukhraj', '45-50', 'G1', 6_200, 2_410),
      stockLine('s4', 'Hoshiarpur Cold Store', 'Santana', '50-55', 'G3', 5_000, 1_180),
      stockLine('s5', 'Nawanshahr Cold Store', 'Kufri Pukhraj', '35-45', 'G2', 3_800, 3_800),
      stockLine('s6', 'Nawanshahr Cold Store', 'Santana', '45-50', 'G2', 9_100, 3_870),
    ],
    inTransit: [
      { id: 'd1', gatePassNumber: 'DSP-0142', truckNumber: 'PB10 AB 4521', farmers: 3, bags: 420, dispatchedAt: `${isoDaysFromToday(0)}T08:30:00` },
      { id: 'd2', gatePassNumber: 'DSP-0141', truckNumber: 'PB08 CK 1180', farmers: 2, bags: 380, dispatchedAt: `${isoDaysFromToday(0)}T07:10:00` },
      { id: 'd3', gatePassNumber: 'DSP-0140', truckNumber: 'PB32 F 9902', farmers: 4, bags: 450, dispatchedAt: `${isoDaysFromToday(-1)}T16:45:00` },
      { id: 'd4', gatePassNumber: 'DSP-0139', truckNumber: 'PB07 BT 3307', farmers: 1, bags: 300, dispatchedAt: `${isoDaysFromToday(-1)}T14:20:00` },
    ],
  }
}
