import type { ContractFarmer, ContractUnit, NamedRecord } from '@/features/seed-contracts/api/types'
import type { SeedRequisition, SeedRequisitionStatus } from '@/features/seed-requisitions/api/types'
import { isoDaysFromToday } from '@/lib/mock'
import type { CreateSeedDispatchBody, SeedDispatch, SeedDispatchLine } from './types'

/** Invented farmers and trucks; varieties, sizes, rates and facilities match the masters. */

const named = (name: string): NamedRecord => ({ id: name, name })

const farmer = (
  accountNumber: string,
  name: string,
  family: string,
  station: string,
): ContractFarmer => ({
  id: accountNumber,
  name,
  accountNumber,
  family: named(family),
  station: named(station),
})

export const SAMPLE_FARMERS = {
  gurpreet: farmer('101', 'Gurpreet Singh', 'Sandhu', 'Jalandhar'),
  harjit: farmer('102', 'Harjit Singh', 'Sandhu', 'Jalandhar'),
  balwinder: farmer('118', 'Balwinder Kaur', 'Gill', 'Hoshiarpur'),
  manpreet: farmer('124', 'Manpreet Singh', 'Dhaliwal', 'Kapurthala'),
  sukhdev: farmer('131', 'Sukhdev Singh', 'Dhaliwal', 'Kapurthala'),
  jaswant: farmer('140', 'Jaswant Singh', 'Grewal', 'Ludhiana'),
  rajinder: farmer('152', 'Rajinder Kumar', 'Sharma', 'Hoshiarpur'),
  paramjit: farmer('167', 'Paramjit Singh', 'Brar', 'Moga'),
}

const FARMERS = SAMPLE_FARMERS

/** Seed bags per acre by variety and seed size. */
export const SAMPLE_RATES: Record<string, number> = {
  'B101 40-45': 30,
  'B101 45-50': 34,
  'Himalini 40-45': 30,
  'Santana 30-40': 26,
  'Santana 40-52': 38,
  'Santana 52-60': 50,
}

const RATES = SAMPLE_RATES

const requisitionId = (farmerKey: keyof typeof FARMERS, variety: string, unit: ContractUnit) =>
  `req-${FARMERS[farmerKey].id}-${variety}-${unit}`

type LineInput = [
  farmer: keyof typeof FARMERS,
  unit: ContractUnit,
  variety: string,
  seedSize: string,
  generation: string,
  facility: string,
  bags: number,
]

type DispatchInput = Pick<SeedDispatch, 'toLocation' | 'truckNumber' | 'status'> &
  Partial<
    Pick<
      SeedDispatch,
      | 'driverMobileNumber'
      | 'gatePassNumber'
      | 'weightSlipNumber'
      | 'grossWeightKg'
      | 'tareWeightKg'
      | 'remarks'
    >
  > & {
    /** `MM-DD`, between July and December of the season's first year. */
    day: string
    lines: LineInput[]
  }

const DISPATCHES: DispatchInput[] = [
  {
    day: '10-28',
    toLocation: 'Nakodar, Jalandhar',
    truckNumber: 'PB08 CK 1180',
    status: 'IN_TRANSIT',
    driverMobileNumber: '9800000001',
    gatePassNumber: 'GP-1052',
    weightSlipNumber: 'WS-2210',
    grossWeightKg: 23_480,
    tareWeightKg: 8_260,
    lines: [
      ['gurpreet', 'ACRES', 'Santana', '40-52', 'G2', 'Sukhjit Cold Storage', 190],
      ['harjit', 'ACRES', 'Santana', '40-52', 'G2', 'Sukhjit Cold Storage', 114],
    ],
  },
  {
    day: '10-27',
    toLocation: 'Dharamkot, Moga',
    truckNumber: 'PB10 AB 4521',
    status: 'IN_TRANSIT',
    driverMobileNumber: '9800000002',
    gatePassNumber: 'GP-1051',
    remarks: 'Weight slip to follow from the driver.',
    lines: [['paramjit', 'BAGS', 'B101', '45-50', 'Foundation', 'BAPL', 280]],
  },
  {
    day: '10-26',
    toLocation: 'Dasuya, Hoshiarpur',
    truckNumber: 'PB07 BT 3307',
    status: 'IN_TRANSIT',
    grossWeightKg: 21_900,
    lines: [
      ['balwinder', 'ACRES', 'Himalini', '40-45', 'G1', 'Dhillon Cold Storage', 135],
      ['balwinder', 'BAGS', 'Santana', '30-40', 'G3', 'Dhillon Cold Storage', 60],
      ['rajinder', 'ACRES', 'Himalini', '40-45', 'G1', 'Dhillon Cold Storage', 75],
    ],
  },
  {
    day: '10-22',
    toLocation: 'Sultanpur Lodhi, Kapurthala',
    truckNumber: 'PB09 M 6614',
    status: 'DELIVERED',
    driverMobileNumber: '9800000003',
    gatePassNumber: 'GP-1048',
    weightSlipNumber: 'WS-2204',
    grossWeightKg: 24_150,
    tareWeightKg: 8_400,
    lines: [
      ['manpreet', 'ACRES', 'Santana', '52-60', 'G2', 'Surinder Cold Storage', 200],
      ['sukhdev', 'BAGS', 'Santana', '40-52', 'G2', 'Surinder Cold Storage', 115],
    ],
  },
  {
    day: '10-20',
    toLocation: 'Jagraon, Ludhiana',
    truckNumber: 'PB10 DS 7745',
    status: 'CANCELLED',
    driverMobileNumber: '9800000004',
    gatePassNumber: 'GP-1046',
    remarks: 'Truck broke down before leaving. Bags were loaded on PB10 FG 2093 instead.',
    lines: [['jaswant', 'ACRES', 'B101', '40-45', 'Certified', 'BAPL', 240]],
  },
  {
    day: '10-20',
    toLocation: 'Jagraon, Ludhiana',
    truckNumber: 'PB10 FG 2093',
    status: 'DELIVERED',
    driverMobileNumber: '9800000005',
    gatePassNumber: 'GP-1047',
    weightSlipNumber: 'WS-2201',
    grossWeightKg: 20_350,
    tareWeightKg: 8_300,
    lines: [['jaswant', 'ACRES', 'B101', '40-45', 'Certified', 'BAPL', 240]],
  },
  {
    day: '10-16',
    toLocation: 'Nakodar, Jalandhar',
    truckNumber: 'PB08 CK 1180',
    status: 'DELIVERED',
    driverMobileNumber: '9800000001',
    gatePassNumber: 'GP-1041',
    weightSlipNumber: 'WS-2196',
    grossWeightKg: 25_760,
    tareWeightKg: 8_260,
    lines: [
      ['gurpreet', 'ACRES', 'Santana', '40-52', 'G2', 'Sukhjit Cold Storage', 152],
      ['gurpreet', 'ACRES', 'Santana', '40-52', 'G3', 'Shyam Mohan Cold Storage', 38],
      ['harjit', 'BAGS', 'B101', '45-50', 'G1', 'Shyam Mohan Cold Storage', 160],
    ],
  },
  {
    day: '10-13',
    toLocation: 'Garhshankar, Hoshiarpur',
    truckNumber: 'PB32 F 9902',
    status: 'DELIVERED',
    gatePassNumber: 'GP-1037',
    weightSlipNumber: 'WS-2190',
    grossWeightKg: 18_740,
    tareWeightKg: 7_890,
    lines: [
      ['rajinder', 'BAGS', 'Santana', '30-40', 'G3', 'Manhoar Cold Storage', 125],
      ['balwinder', 'ACRES', 'Santana', '30-40', 'G3', 'Manhoar Cold Storage', 91],
    ],
  },
  {
    day: '10-09',
    toLocation: 'Dharamkot, Moga',
    truckNumber: 'PB10 AB 4521',
    status: 'DELIVERED',
    driverMobileNumber: '9800000002',
    gatePassNumber: 'GP-1032',
    weightSlipNumber: 'WS-2183',
    grossWeightKg: 22_600,
    tareWeightKg: 8_350,
    lines: [
      ['paramjit', 'ACRES', 'B101', '45-50', 'Foundation', 'BAPL', 170],
      ['jaswant', 'BAGS', 'B101', '40-45', 'Certified', 'BAPL', 115],
    ],
  },
  {
    day: '10-05',
    toLocation: 'Sultanpur Lodhi, Kapurthala',
    truckNumber: 'PB09 M 6614',
    status: 'DELIVERED',
    driverMobileNumber: '9800000003',
    gatePassNumber: 'GP-1028',
    weightSlipNumber: 'WS-2177',
    grossWeightKg: 21_150,
    tareWeightKg: 8_400,
    lines: [
      ['sukhdev', 'ACRES', 'Santana', '40-52', 'G2', 'Surinder Cold Storage', 95],
      ['manpreet', 'BAGS', 'Himalini', '40-45', 'G1', 'Dhillon Cold Storage', 100],
      ['manpreet', 'ACRES', 'Santana', '52-60', 'G2', 'Surinder Cold Storage', 60],
    ],
  },
]

const toLine = (
  id: string,
  [farmerKey, unit, variety, seedSize, generation, facility, bags]: LineInput,
): SeedDispatchLine => ({
  id,
  requisitionId: requisitionId(farmerKey, variety, unit),
  unit,
  farmer: FARMERS[farmerKey],
  variety: named(variety),
  seedSize: named(seedSize),
  generation: named(generation),
  facility: named(facility),
  bags,
  bagsPerAcre: RATES[`${variety} ${seedSize}`] ?? null,
})

/** Trucks added with the form, by season id. Kept in memory only, so a refresh clears them. */
const created = new Map<string, SeedDispatch[]>()

/** `lines` carries the names the list shows; the API will look those up itself. */
export function addSampleDispatch(
  { farmingSeasonId, lines: _ids, ...details }: CreateSeedDispatchBody,
  lines: SeedDispatchLine[],
): SeedDispatch {
  const id = crypto.randomUUID()
  const now = new Date().toISOString()
  const { grossWeightKg, tareWeightKg } = details
  const dispatch: SeedDispatch = {
    ...details,
    id,
    netWeightKg:
      grossWeightKg !== null && tareWeightKg !== null ? grossWeightKg - tareWeightKg : null,
    status: 'IN_TRANSIT',
    lines: lines.map((line, index) => ({ ...line, id: `${id}-line-${index + 1}` })),
    createdBy: named('You'),
    createdAt: now,
    updatedAt: now,
  }
  created.set(farmingSeasonId, [dispatch, ...(created.get(farmingSeasonId) ?? [])])
  return dispatch
}

type RequisitionInput = {
  farmer: keyof typeof FARMERS
  unit: ContractUnit
  variety: string
  seedSize: string
  requested: number
  /** Days from today. Negative dates are already past. */
  deliveryIn: number
  status?: SeedRequisitionStatus
}

const REQUISITIONS: RequisitionInput[] = [
  { farmer: 'gurpreet', unit: 'ACRES', variety: 'Santana', seedSize: '40-52', requested: 12, deliveryIn: -9 },
  { farmer: 'harjit', unit: 'ACRES', variety: 'Santana', seedSize: '40-52', requested: 5, deliveryIn: 4 },
  { farmer: 'harjit', unit: 'BAGS', variety: 'B101', seedSize: '45-50', requested: 160, deliveryIn: -20 },
  { farmer: 'balwinder', unit: 'ACRES', variety: 'Himalini', seedSize: '40-45', requested: 6, deliveryIn: 3 },
  { farmer: 'balwinder', unit: 'ACRES', variety: 'Santana', seedSize: '30-40', requested: 3.5, deliveryIn: -18 },
  { farmer: 'balwinder', unit: 'BAGS', variety: 'Santana', seedSize: '30-40', requested: 80, deliveryIn: -6 },
  { farmer: 'rajinder', unit: 'ACRES', variety: 'Himalini', seedSize: '40-45', requested: 4, deliveryIn: 5 },
  { farmer: 'rajinder', unit: 'BAGS', variety: 'Santana', seedSize: '30-40', requested: 125, deliveryIn: -16 },
  { farmer: 'manpreet', unit: 'ACRES', variety: 'Santana', seedSize: '52-60', requested: 5.2, deliveryIn: -14 },
  { farmer: 'manpreet', unit: 'BAGS', variety: 'Himalini', seedSize: '40-45', requested: 150, deliveryIn: 6 },
  { farmer: 'sukhdev', unit: 'ACRES', variety: 'Santana', seedSize: '40-52', requested: 2.5, deliveryIn: -22 },
  { farmer: 'sukhdev', unit: 'BAGS', variety: 'Santana', seedSize: '40-52', requested: 115, deliveryIn: -12 },
  { farmer: 'paramjit', unit: 'ACRES', variety: 'B101', seedSize: '45-50', requested: 5, deliveryIn: -19 },
  { farmer: 'paramjit', unit: 'BAGS', variety: 'B101', seedSize: '45-50', requested: 400, deliveryIn: -3 },
  { farmer: 'jaswant', unit: 'ACRES', variety: 'B101', seedSize: '40-45', requested: 10, deliveryIn: 2 },
  { farmer: 'jaswant', unit: 'BAGS', variety: 'B101', seedSize: '40-45', requested: 115, deliveryIn: -15 },
  {
    farmer: 'jaswant',
    unit: 'ACRES',
    variety: 'B101',
    seedSize: '40-45',
    requested: 1,
    deliveryIn: 12,
    status: 'PENDING',
  },
]

const CREATED_BY = named('Head Office')

/** Sample requisitions for the invented farmers. Approved rows can still be awaiting dispatch. */
export function sampleRequisitions(startYear: number): SeedRequisition[] {
  return REQUISITIONS.map((row) => {
    const requisitionDate = `${startYear}-10-01`
    const id =
      row.status === 'PENDING'
        ? `req-${FARMERS[row.farmer].id}-${row.variety}-${row.unit}-pending`
        : requisitionId(row.farmer, row.variety, row.unit)
    return {
      id,
      contractId: `contract-${FARMERS[row.farmer].id}-${row.variety}-${row.unit}`,
      unit: row.unit,
      farmer: FARMERS[row.farmer],
      variety: named(row.variety),
      seedSize: named(row.seedSize),
      requested: row.requested,
      requisitionDate,
      requestedDeliveryDate: isoDaysFromToday(row.deliveryIn),
      status: row.status ?? 'APPROVED',
      remarks: null,
      createdBy: CREATED_BY,
      createdAt: `${requisitionDate}T09:00:00+05:30`,
      updatedAt: `${requisitionDate}T09:00:00+05:30`,
    }
  })
}

export type SampleContract = {
  id: string
  unit: ContractUnit
  farmer: ContractFarmer
  variety: NamedRecord
  seedSize: NamedRecord
  contracted: number
  requested: number
  /** Season rate used to turn bag contracts into acres. */
  bagsPerAcre: number | null
}

const CONTRACTS: Array<{
  farmer: keyof typeof FARMERS
  unit: ContractUnit
  variety: string
  seedSize: string
  contracted: number
  requested: number
}> = [
  { farmer: 'gurpreet', unit: 'ACRES', variety: 'Santana', seedSize: '40-52', contracted: 14, requested: 12 },
  { farmer: 'harjit', unit: 'ACRES', variety: 'Santana', seedSize: '40-52', contracted: 6, requested: 5 },
  { farmer: 'harjit', unit: 'BAGS', variety: 'B101', seedSize: '45-50', contracted: 180, requested: 160 },
  { farmer: 'balwinder', unit: 'ACRES', variety: 'Himalini', seedSize: '40-45', contracted: 7, requested: 6 },
  { farmer: 'balwinder', unit: 'ACRES', variety: 'Santana', seedSize: '30-40', contracted: 4, requested: 3.5 },
  { farmer: 'balwinder', unit: 'BAGS', variety: 'Santana', seedSize: '30-40', contracted: 90, requested: 80 },
  { farmer: 'rajinder', unit: 'ACRES', variety: 'Himalini', seedSize: '40-45', contracted: 5, requested: 4 },
  { farmer: 'rajinder', unit: 'BAGS', variety: 'Santana', seedSize: '30-40', contracted: 140, requested: 125 },
  { farmer: 'manpreet', unit: 'ACRES', variety: 'Santana', seedSize: '52-60', contracted: 6, requested: 5.2 },
  { farmer: 'manpreet', unit: 'BAGS', variety: 'Himalini', seedSize: '40-45', contracted: 160, requested: 150 },
  { farmer: 'sukhdev', unit: 'ACRES', variety: 'Santana', seedSize: '40-52', contracted: 3, requested: 2.5 },
  { farmer: 'sukhdev', unit: 'BAGS', variety: 'Santana', seedSize: '40-52', contracted: 130, requested: 115 },
  { farmer: 'paramjit', unit: 'ACRES', variety: 'B101', seedSize: '45-50', contracted: 6, requested: 5 },
  { farmer: 'paramjit', unit: 'BAGS', variety: 'B101', seedSize: '45-50', contracted: 420, requested: 400 },
  { farmer: 'jaswant', unit: 'ACRES', variety: 'B101', seedSize: '40-45', contracted: 12, requested: 11 },
  { farmer: 'jaswant', unit: 'BAGS', variety: 'B101', seedSize: '40-45', contracted: 130, requested: 115 },
]

export const sampleContracts = (): SampleContract[] =>
  CONTRACTS.map((row) => ({
    id: `contract-${FARMERS[row.farmer].id}-${row.variety}-${row.unit}`,
    unit: row.unit,
    farmer: FARMERS[row.farmer],
    variety: named(row.variety),
    seedSize: named(row.seedSize),
    contracted: row.contracted,
    requested: row.requested,
    bagsPerAcre: RATES[`${row.variety} ${row.seedSize}`] ?? null,
  }))

export type SampleTransferStatus = 'ACTIVE' | 'CANCELLED'

export type SampleTransferLine = {
  id: string
  variety: NamedRecord
  seedSize: NamedRecord
  generation: NamedRecord
  bags: number
  bagsPerAcre: number
  unit: ContractUnit
}

export type SampleTransfer = {
  id: string
  transferDate: string
  fromFarmer: ContractFarmer
  toFarmer: ContractFarmer
  toLocation: string
  truckNumber: string
  driverMobileNumber: string | null
  gatePassNumber: string | null
  weightSlipNumber: string | null
  grossWeightKg: number | null
  tareWeightKg: number | null
  netWeightKg: number | null
  status: SampleTransferStatus
  remarks: string | null
  createdBy: NamedRecord
  createdAt: string
  updatedAt: string
  lines: SampleTransferLine[]
}

const transferLine = (
  id: string,
  variety: string,
  seedSize: string,
  generation: string,
  bags: number,
  unit: ContractUnit,
): SampleTransferLine => ({
  id,
  variety: named(variety),
  seedSize: named(seedSize),
  generation: named(generation),
  bags,
  bagsPerAcre: RATES[`${variety} ${seedSize}`] ?? 0,
  unit,
})

/** Bags moved after dispatch. Acre transfers stay on acre contracts; bag transfers stay on bags. */
export function sampleTransfers(startYear: number): SampleTransfer[] {
  return [
    {
      id: 'transfer-1',
      transferDate: `${startYear}-11-04`,
      fromFarmer: FARMERS.sukhdev,
      toFarmer: FARMERS.harjit,
      toLocation: 'Jalandhar',
      truckNumber: 'PB09 M 6614',
      driverMobileNumber: '9876501122',
      gatePassNumber: 'GP-4412',
      weightSlipNumber: 'WS-1904',
      grossWeightKg: 2140,
      tareWeightKg: 240,
      netWeightKg: 1900,
      status: 'ACTIVE',
      remarks: 'Sukhdev had a surplus acre of Santana.',
      createdBy: CREATED_BY,
      createdAt: `${startYear}-11-04T10:20:00+05:30`,
      updatedAt: `${startYear}-11-04T10:20:00+05:30`,
      lines: [transferLine('transfer-1-line-1', 'Santana', '40-52', 'G2', 38, 'ACRES')],
    },
    {
      id: 'transfer-2',
      transferDate: `${startYear}-11-06`,
      fromFarmer: FARMERS.paramjit,
      toFarmer: FARMERS.harjit,
      toLocation: 'Jalandhar',
      truckNumber: 'PB10 AB 4521',
      driverMobileNumber: '9814407788',
      gatePassNumber: 'GP-4430',
      weightSlipNumber: 'WS-1918',
      grossWeightKg: 1760,
      tareWeightKg: 260,
      netWeightKg: 1500,
      status: 'ACTIVE',
      remarks: null,
      createdBy: CREATED_BY,
      createdAt: `${startYear}-11-06T09:05:00+05:30`,
      updatedAt: `${startYear}-11-06T09:05:00+05:30`,
      lines: [transferLine('transfer-2-line-1', 'B101', '45-50', 'Foundation', 30, 'BAGS')],
    },
    {
      id: 'transfer-3',
      transferDate: `${startYear}-11-08`,
      fromFarmer: FARMERS.rajinder,
      toFarmer: FARMERS.balwinder,
      toLocation: 'Hoshiarpur',
      truckNumber: 'PB32 F 9902',
      driverMobileNumber: null,
      gatePassNumber: 'GP-4441',
      weightSlipNumber: null,
      grossWeightKg: null,
      tareWeightKg: null,
      netWeightKg: null,
      status: 'ACTIVE',
      remarks: 'Moved after Rajinder finished planting.',
      createdBy: CREATED_BY,
      createdAt: `${startYear}-11-08T14:40:00+05:30`,
      updatedAt: `${startYear}-11-08T14:40:00+05:30`,
      lines: [transferLine('transfer-3-line-1', 'Santana', '30-40', 'G1', 20, 'BAGS')],
    },
    {
      id: 'transfer-4',
      transferDate: `${startYear}-11-10`,
      fromFarmer: FARMERS.gurpreet,
      toFarmer: FARMERS.jaswant,
      toLocation: 'Ludhiana',
      truckNumber: 'PB10 FG 2093',
      driverMobileNumber: '9872211003',
      gatePassNumber: 'GP-4458',
      weightSlipNumber: 'WS-1931',
      grossWeightKg: 980,
      tareWeightKg: 230,
      netWeightKg: 750,
      status: 'CANCELLED',
      remarks: 'Cancelled before the bags left.',
      createdBy: CREATED_BY,
      createdAt: `${startYear}-11-10T11:15:00+05:30`,
      updatedAt: `${startYear}-11-10T16:02:00+05:30`,
      lines: [transferLine('transfer-4-line-1', 'Santana', '40-52', 'G2', 15, 'ACRES')],
    },
  ]
}

export const transferBags = (transfer: SampleTransfer) =>
  transfer.lines.reduce((total, line) => total + line.bags, 0)

/**
 * Kept so existing dispatch screens can keep calling it. The sample requisitions now
 * ask for more than the sample trucks sent, so awaiting dispatch is visible.
 */
export function withSampleRequisitions(
  requisitions: SeedRequisition[],
  _dispatches: ReadonlyArray<SeedDispatch>,
): SeedRequisition[] {
  return requisitions
}

/** Trucks added this session and the ten samples, newest first. */
export const listSampleDispatches = (farmingSeasonId: string, startYear: number) =>
  [...(created.get(farmingSeasonId) ?? []), ...sampleDispatches(startYear)].sort((a, b) =>
    b.dispatchDate.localeCompare(a.dispatchDate),
  )

/** Ten trucks, newest first, dated in the season that starts in `startYear`. */
const sampleDispatches = (startYear: number): SeedDispatch[] =>
  DISPATCHES.map(({ day, lines, ...input }, index) => {
    const id = `dispatch-${index + 1}`
    const grossWeightKg = input.grossWeightKg ?? null
    const tareWeightKg = input.tareWeightKg ?? null
    const dispatchDate = `${startYear}-${day}`
    return {
      id,
      dispatchDate,
      toLocation: input.toLocation,
      truckNumber: input.truckNumber,
      driverMobileNumber: input.driverMobileNumber ?? null,
      gatePassNumber: input.gatePassNumber ?? null,
      weightSlipNumber: input.weightSlipNumber ?? null,
      grossWeightKg,
      tareWeightKg,
      netWeightKg:
        grossWeightKg !== null && tareWeightKg !== null ? grossWeightKg - tareWeightKg : null,
      status: input.status,
      remarks: input.remarks ?? null,
      lines: lines.map((line, lineIndex) => toLine(`${id}-line-${lineIndex + 1}`, line)),
      createdBy: named('Head Office'),
      createdAt: `${dispatchDate}T09:30:00+05:30`,
      updatedAt: `${dispatchDate}T17:00:00+05:30`,
    }
  })
