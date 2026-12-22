import { isoDaysFromToday } from '@/lib/mock'

export type IncomingGatePass = {
  id: string
  gatePassNumber: number
  manualNumber: string | null
  receivedOn: string
  farmer: string
  variety: string
  location: string
  truckNumber: string
  bags: number
  netWeightKg: number
}

export type AllocationStatus = 'UNALLOCATED' | 'PARTIALLY_ALLOCATED' | 'FULLY_ALLOCATED'

export type CostDriver =
  | 'SEED_BAGS'
  | 'NET_INCOMING_WEIGHT_WITH_BARDANA'
  | 'ACRES'
  | 'INCOMING_BAGS'
  | 'GRADING_BAGS'
  | 'NET_AMOUNT_PAYABLE'

export type FinanceParticular = {
  id: string
  name: string
  costDriver: CostDriver
  rate: number
}

export type SettlementsDashboard = {
  season: string
  stats: {
    incomingPasses: number
    notGraded: number
    bagsReceived: number
    netWeightKg: number
    gradingPasses: number
  }
  notGraded: IncomingGatePass[]
  allocation: Array<{ status: AllocationStatus; passes: number; bags: number }>
  particulars: FinanceParticular[]
}

export const COST_DRIVER_LABELS: Record<CostDriver, string> = {
  SEED_BAGS: 'Per seed bag',
  NET_INCOMING_WEIGHT_WITH_BARDANA: 'Net incoming weight',
  ACRES: 'Per acre',
  INCOMING_BAGS: 'Per incoming bag',
  GRADING_BAGS: 'Per grading bag',
  NET_AMOUNT_PAYABLE: 'Net amount payable',
}

export function buildSettlementsDashboard(season: string): SettlementsDashboard {
  const isCurrent = season === '2026-27'
  return {
    season,
    stats: isCurrent
      ? { incomingPasses: 18, notGraded: 6, bagsReceived: 2_940, netWeightKg: 148_250, gradingPasses: 12 }
      : { incomingPasses: 1_284, notGraded: 0, bagsReceived: 211_400, netWeightKg: 10_612_800, gradingPasses: 1_190 },
    notGraded: isCurrent
      ? [
          { id: 'i1', gatePassNumber: 18, manualNumber: '4471', receivedOn: isoDaysFromToday(0), farmer: 'Harjit Singh', variety: 'Kufri Jyoti', location: 'Jalandhar yard', truckNumber: 'PB10 AB 4521', bags: 210, netWeightKg: 10_480 },
          { id: 'i2', gatePassNumber: 17, manualNumber: null, receivedOn: isoDaysFromToday(0), farmer: 'Baldev Singh', variety: 'Kufri Pukhraj', location: 'Hoshiarpur yard', truckNumber: 'PB07 BT 3307', bags: 185, netWeightKg: 9_320 },
          { id: 'i3', gatePassNumber: 16, manualNumber: '4468', receivedOn: isoDaysFromToday(-1), farmer: 'Kuldeep Singh', variety: 'Santana', location: 'Jalandhar yard', truckNumber: 'PB08 CK 1180', bags: 240, netWeightKg: 12_150 },
          { id: 'i4', gatePassNumber: 15, manualNumber: '4466', receivedOn: isoDaysFromToday(-1), farmer: 'Manpreet Kaur', variety: 'Kufri Jyoti', location: 'Nawanshahr yard', truckNumber: 'PB32 F 9902', bags: 160, netWeightKg: 8_010 },
          { id: 'i5', gatePassNumber: 14, manualNumber: null, receivedOn: isoDaysFromToday(-2), farmer: 'Jaspal Singh', variety: 'Kufri Pukhraj', location: 'Hoshiarpur yard', truckNumber: 'PB10 GH 7781', bags: 198, netWeightKg: 9_905 },
          { id: 'i6', gatePassNumber: 13, manualNumber: '4460', receivedOn: isoDaysFromToday(-3), farmer: 'Gurdev Singh', variety: 'Santana', location: 'Jalandhar yard', truckNumber: 'PB02 KL 5523', bags: 225, netWeightKg: 11_260 },
        ]
      : [],
    allocation: isCurrent
      ? [
          { status: 'UNALLOCATED', passes: 8, bags: 1_420 },
          { status: 'PARTIALLY_ALLOCATED', passes: 3, bags: 610 },
          { status: 'FULLY_ALLOCATED', passes: 1, bags: 190 },
        ]
      : [
          { status: 'UNALLOCATED', passes: 0, bags: 0 },
          { status: 'PARTIALLY_ALLOCATED', passes: 14, bags: 2_310 },
          { status: 'FULLY_ALLOCATED', passes: 1_176, bags: 205_900 },
        ],
    particulars: [
      { id: 'f1', name: 'Seed cost', costDriver: 'SEED_BAGS', rate: 1_450 },
      { id: 'f2', name: 'Bardana', costDriver: 'INCOMING_BAGS', rate: 28 },
      { id: 'f3', name: 'Paladaar (loading)', costDriver: 'INCOMING_BAGS', rate: 6.5 },
      { id: 'f4', name: 'Grading charges', costDriver: 'GRADING_BAGS', rate: 12 },
      { id: 'f5', name: 'Field supervision', costDriver: 'ACRES', rate: 350 },
      { id: 'f6', name: 'Transport', costDriver: 'NET_INCOMING_WEIGHT_WITH_BARDANA', rate: 0.45 },
    ],
  }
}
