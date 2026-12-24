import type { ContractFarmer, ContractUnit } from '@/features/seed-contracts/api/types'
import {
  sampleContracts,
  sampleRequisitions,
  sampleTransfers,
  type SampleContract,
  type SampleTransfer,
  type SampleTransferLine,
} from '@/features/dispatch/api/mock-data'
import { acresOfLines, type SizeOption } from '@/features/dispatch/lib/dispatchable'
import { bagsOf, toLineRows, type DispatchLineRow } from '@/features/dispatch/lib/summary'
import type { SeedDispatch } from '@/features/dispatch/api/types'
import { awaitingLots, type AwaitingLot } from '@/features/dispatch/lib/awaiting'
import { sampleSizeOptions } from '@/features/dispatch/lib/sample-sizes'
import type { SeedRequisition } from '@/features/seed-requisitions/api/types'
import type { SummaryDimension, SummaryUnit } from '../schemas'

export type UnitPosition = {
  contracted: number
  requested: number
  dispatched: number
  transferIn: number
  transferOut: number
  net: number
  awaiting: number
}

export type FarmerSupply = {
  farmer: ContractFarmer
  acres: UnitPosition | null
  bags: UnitPosition | null
  /** Bag-contract quantities converted to acres, using each line's own rate. */
  bagsAsAcres: UnitPosition | null
  /** Acre-contract acres plus bag quantities converted to acres. */
  totalAcres: UnitPosition | null
  contracts: SampleContract[]
  requisitions: SeedRequisition[]
  transfers: SampleTransfer[]
}

export type SummaryGroup = {
  id: string
  label: string
  hint?: string
  farmers: FarmerSupply[]
  acres: UnitPosition | null
  bags: UnitPosition | null
  bagsAsAcres: UnitPosition | null
  totalAcres: UnitPosition | null
}

const round2 = (value: number) => Math.round(value * 100) / 100

const emptyPosition = (): UnitPosition => ({
  contracted: 0,
  requested: 0,
  dispatched: 0,
  transferIn: 0,
  transferOut: 0,
  net: 0,
  awaiting: 0,
})

const addPosition = (left: UnitPosition, right: UnitPosition): UnitPosition => ({
  contracted: round2(left.contracted + right.contracted),
  requested: round2(left.requested + right.requested),
  dispatched: round2(left.dispatched + right.dispatched),
  transferIn: round2(left.transferIn + right.transferIn),
  transferOut: round2(left.transferOut + right.transferOut),
  net: round2(left.net + right.net),
  awaiting: round2(left.awaiting + right.awaiting),
})

const unitKey = (unit: ContractUnit): SummaryUnit => (unit === 'ACRES' ? 'acres' : 'bags')

const acresFromBags = (bags: number, bagsPerAcre: number | null) =>
  bagsPerAcre ? round2(bags / bagsPerAcre) : 0

const transferAmount = (line: SampleTransferLine) =>
  line.unit === 'ACRES' ? round2(line.bags / line.bagsPerAcre) : line.bags

const rateFor = (
  sizes: ReadonlyArray<SizeOption>,
  varietyId: string,
  seedSizeId: string | null | undefined,
) =>
  seedSizeId
    ? (sizes.find((size) => size.varietyId === varietyId && size.id === seedSizeId)?.bagsPerAcre ??
      null)
    : null

const combineAcres = (
  acres: UnitPosition | null,
  bagsAsAcres: UnitPosition | null,
): UnitPosition | null => {
  if (!acres && !bagsAsAcres) return null
  return addPosition(acres ?? emptyPosition(), bagsAsAcres ?? emptyPosition())
}

const applyTransferLines = (
  supply: FarmerSupply,
  transfers: ReadonlyArray<SampleTransfer>,
) => {
  for (const transfer of transfers) {
    if (transfer.status === 'CANCELLED') continue
    for (const line of transfer.lines) {
      const key = unitKey(line.unit)
      const position = supply[key]
      const holdsContract = supply.contracts.some(
        (contract) => contract.unit === line.unit && contract.variety.name === line.variety.name,
      )
      if (!position || !holdsContract) continue
      const amount = transferAmount(line)
      if (transfer.toFarmer.id === supply.farmer.id) {
        position.transferIn = round2(position.transferIn + amount)
      }
      if (transfer.fromFarmer.id === supply.farmer.id) {
        position.transferOut = round2(position.transferOut + amount)
      }
      if (line.unit !== 'BAGS' || !supply.bagsAsAcres) continue
      const converted = acresFromBags(line.bags, line.bagsPerAcre)
      if (transfer.toFarmer.id === supply.farmer.id) {
        supply.bagsAsAcres.transferIn = round2(supply.bagsAsAcres.transferIn + converted)
      }
      if (transfer.fromFarmer.id === supply.farmer.id) {
        supply.bagsAsAcres.transferOut = round2(supply.bagsAsAcres.transferOut + converted)
      }
    }
  }
}

const fillBagAcres = (
  supply: FarmerSupply,
  lines: ReadonlyArray<DispatchLineRow>,
  lots: ReadonlyArray<AwaitingLot>,
  sizes: ReadonlyArray<SizeOption>,
) => {
  if (!supply.bags) {
    supply.bagsAsAcres = null
    return
  }
  const converted = supply.bagsAsAcres ?? emptyPosition()
  converted.dispatched = acresOfLines(lines.filter(({ unit }) => unit === 'BAGS'))
  converted.awaiting = round2(
    lots
      .filter(({ requisition }) => requisition.unit === 'BAGS')
      .reduce((total, lot) => {
        const rate = rateFor(sizes, lot.requisition.variety.id, lot.requisition.seedSize?.id)
        return total + acresFromBags(lot.quantity.remaining, rate)
      }, 0),
  )
  supply.bagsAsAcres = converted
}

const finishPositions = (supply: FarmerSupply) => {
  for (const key of ['acres', 'bags', 'bagsAsAcres'] as const) {
    const position = supply[key]
    if (!position) continue
    position.net = round2(position.dispatched + position.transferIn - position.transferOut)
  }
  supply.totalAcres = combineAcres(supply.acres, supply.bagsAsAcres)
}

const addContract = (supply: FarmerSupply, contract: SampleContract) => {
  const key = unitKey(contract.unit)
  const position = supply[key] ?? emptyPosition()
  position.contracted = round2(position.contracted + contract.contracted)
  position.requested = round2(position.requested + contract.requested)
  supply[key] = position
  if (contract.unit !== 'BAGS') return
  const converted = supply.bagsAsAcres ?? emptyPosition()
  converted.contracted = round2(
    converted.contracted + acresFromBags(contract.contracted, contract.bagsPerAcre),
  )
  converted.requested = round2(
    converted.requested + acresFromBags(contract.requested, contract.bagsPerAcre),
  )
  supply.bagsAsAcres = converted
}

export function farmerSupplies(
  startYear: number,
  dispatches: ReadonlyArray<SeedDispatch>,
  today: string,
): FarmerSupply[] {
  const contracts = sampleContracts()
  const requisitions = sampleRequisitions(startYear)
  const transfers = sampleTransfers(startYear)
  const sizes = sampleSizeOptions()
  const lots = awaitingLots(requisitions, dispatches, sizes, today)
  const lines = toLineRows(dispatches).filter(({ status }) => status !== 'CANCELLED')

  const byFarmer = new Map<string, FarmerSupply>()
  for (const contract of contracts) {
    const current = byFarmer.get(contract.farmer.id) ?? {
      farmer: contract.farmer,
      acres: null,
      bags: null,
      bagsAsAcres: null,
      totalAcres: null,
      contracts: [],
      requisitions: [],
      transfers: [],
    }
    current.contracts.push(contract)
    current.requisitions = requisitions.filter((row) => row.farmer.id === contract.farmer.id)
    addContract(current, contract)
    byFarmer.set(contract.farmer.id, current)
  }

  for (const supply of byFarmer.values()) {
    const farmerLines = lines.filter(({ farmer }) => farmer.id === supply.farmer.id)
    if (supply.acres) {
      supply.acres.dispatched = acresOfLines(farmerLines.filter(({ unit }) => unit === 'ACRES'))
    }
    if (supply.bags) {
      supply.bags.dispatched = bagsOf(farmerLines.filter(({ unit }) => unit === 'BAGS'))
    }

    const farmerLots = lots.filter(({ requisition }) => requisition.farmer.id === supply.farmer.id)
    if (supply.acres) {
      supply.acres.awaiting = round2(
        farmerLots
          .filter(({ requisition }) => requisition.unit === 'ACRES')
          .reduce((total, lot) => total + lot.quantity.remaining, 0),
      )
    }
    if (supply.bags) {
      supply.bags.awaiting = farmerLots
        .filter(({ requisition }) => requisition.unit === 'BAGS')
        .reduce((total, lot) => total + lot.quantity.remaining, 0)
    }

    fillBagAcres(supply, farmerLines, farmerLots, sizes)

    supply.transfers = transfers.filter(
      (transfer) =>
        transfer.status !== 'CANCELLED' &&
        (transfer.fromFarmer.id === supply.farmer.id || transfer.toFarmer.id === supply.farmer.id),
    )
    applyTransferLines(supply, supply.transfers)
    finishPositions(supply)
  }

  return [...byFarmer.values()].sort((a, b) => a.farmer.name.localeCompare(b.farmer.name))
}

function groupKey(farmer: ContractFarmer, varietyName: string | undefined, dimension: SummaryDimension) {
  if (dimension === 'family') return { id: farmer.family.id, label: farmer.family.name }
  if (dimension === 'station') return { id: farmer.station.id, label: farmer.station.name }
  if (dimension === 'variety') {
    return { id: varietyName ?? 'unknown', label: varietyName ?? 'Unknown variety' }
  }
  return {
    id: farmer.id,
    label: farmer.name,
    hint: `${farmer.accountNumber} · ${farmer.station.name}`,
  }
}

const sumFarmers = (farmers: FarmerSupply[], unit: SummaryUnit): UnitPosition | null => {
  const positions = farmers.flatMap((farmer) => farmer[unit] ?? [])
  if (positions.length === 0) return null
  return positions.reduce(addPosition, emptyPosition())
}

const sumBagsAsAcres = (farmers: FarmerSupply[]): UnitPosition | null => {
  const positions = farmers.flatMap((farmer) => farmer.bagsAsAcres ?? [])
  if (positions.length === 0) return null
  return positions.reduce(addPosition, emptyPosition())
}

const groupPositions = (farmers: FarmerSupply[]) => {
  const acres = sumFarmers(farmers, 'acres')
  const bags = sumFarmers(farmers, 'bags')
  const bagsAsAcres = sumBagsAsAcres(farmers)
  return { acres, bags, bagsAsAcres, totalAcres: combineAcres(acres, bagsAsAcres) }
}

function varietySlice(
  farmer: FarmerSupply,
  variety: string,
  startYear: number,
  dispatches: ReadonlyArray<SeedDispatch>,
  today: string,
): FarmerSupply {
  const contracts = farmer.contracts.filter((contract) => contract.variety.name === variety)
  const transfers = farmer.transfers
    .map((transfer) => ({
      ...transfer,
      lines: transfer.lines.filter((line) => line.variety.name === variety),
    }))
    .filter((transfer) => transfer.lines.length > 0)
  const lines = toLineRows(dispatches).filter(
    (line) =>
      line.status !== 'CANCELLED' &&
      line.farmer.id === farmer.farmer.id &&
      line.variety.name === variety,
  )
  const sizes = sampleSizeOptions()
  const lots = awaitingLots(
    sampleRequisitions(startYear).filter(
      (row) => row.farmer.id === farmer.farmer.id && row.variety.name === variety,
    ),
    dispatches,
    sizes,
    today,
  )
  const sliced: FarmerSupply = {
    farmer: farmer.farmer,
    acres: null,
    bags: null,
    bagsAsAcres: null,
    totalAcres: null,
    contracts,
    requisitions: sampleRequisitions(startYear).filter(
      (row) => row.farmer.id === farmer.farmer.id && row.variety.name === variety,
    ),
    transfers,
  }
  for (const contract of contracts) addContract(sliced, contract)
  if (sliced.acres) {
    sliced.acres.dispatched = acresOfLines(lines.filter(({ unit }) => unit === 'ACRES'))
    sliced.acres.awaiting = round2(
      lots
        .filter(({ requisition }) => requisition.unit === 'ACRES')
        .reduce((total, lot) => total + lot.quantity.remaining, 0),
    )
  }
  if (sliced.bags) {
    sliced.bags.dispatched = bagsOf(lines.filter(({ unit }) => unit === 'BAGS'))
    sliced.bags.awaiting = lots
      .filter(({ requisition }) => requisition.unit === 'BAGS')
      .reduce((total, lot) => total + lot.quantity.remaining, 0)
  }
  fillBagAcres(sliced, lines, lots, sizes)
  applyTransferLines(sliced, transfers)
  finishPositions(sliced)
  return sliced
}

const emptyGroup = (
  key: { id: string; label: string; hint?: string },
  farmers: FarmerSupply[],
): SummaryGroup => ({
  ...key,
  farmers,
  acres: null,
  bags: null,
  bagsAsAcres: null,
  totalAcres: null,
})

export function groupSupplies(
  farmers: ReadonlyArray<FarmerSupply>,
  dimension: SummaryDimension,
  startYear: number,
  dispatches: ReadonlyArray<SeedDispatch>,
  today: string,
): SummaryGroup[] {
  if (dimension !== 'variety') {
    const groups = new Map<string, SummaryGroup>()
    for (const farmer of farmers) {
      const key = groupKey(farmer.farmer, undefined, dimension)
      const group = groups.get(key.id)
      if (group) group.farmers.push(farmer)
      else groups.set(key.id, emptyGroup(key, [farmer]))
    }
    return [...groups.values()].map((group) => ({
      ...group,
      ...groupPositions(group.farmers),
    }))
  }

  const groups = new Map<string, FarmerSupply[]>()
  for (const farmer of farmers) {
    const varieties = new Set(farmer.contracts.map((contract) => contract.variety.name))
    for (const variety of varieties) {
      const list = groups.get(variety) ?? []
      list.push(varietySlice(farmer, variety, startYear, dispatches, today))
      groups.set(variety, list)
    }
  }

  return [...groups.entries()]
    .map(([variety, members]) => ({
      id: variety,
      label: variety,
      farmers: members,
      ...groupPositions(members),
    }))
    .sort((a, b) => a.label.localeCompare(b.label))
}

export function headlineOf(farmers: ReadonlyArray<FarmerSupply>) {
  const sum = (unit: SummaryUnit, key: keyof UnitPosition) =>
    round2(farmers.reduce((total, farmer) => total + (farmer[unit]?.[key] ?? 0), 0))
  return {
    contractedAcres: sum('acres', 'contracted'),
    contractedBags: sum('bags', 'contracted'),
    requestedAcres: sum('acres', 'requested'),
    requestedBags: sum('bags', 'requested'),
    dispatchedAcres: sum('acres', 'dispatched'),
    dispatchedBags: sum('bags', 'dispatched'),
    netAcres: sum('acres', 'net'),
    netBags: sum('bags', 'net'),
    awaitingAcres: sum('acres', 'awaiting'),
    awaitingBags: sum('bags', 'awaiting'),
  }
}

export const SUMMARY_COLUMNS: Array<{ key: keyof UnitPosition; label: string }> = [
  { key: 'contracted', label: 'Contracted' },
  { key: 'requested', label: 'Requested' },
  { key: 'dispatched', label: 'Dispatched' },
  { key: 'transferIn', label: 'Transfer in' },
  { key: 'transferOut', label: 'Transfer out' },
  { key: 'net', label: 'Net' },
  { key: 'awaiting', label: 'Awaiting' },
]

export const ACRES_VIEW_COLUMNS = [
  { key: 'acres', label: 'Acres' },
  { key: 'bagsAsAcres', label: 'Bags as acres' },
  { key: 'totalAcres', label: 'Total acres' },
] as const

export type AcresViewKey = (typeof ACRES_VIEW_COLUMNS)[number]['key']
