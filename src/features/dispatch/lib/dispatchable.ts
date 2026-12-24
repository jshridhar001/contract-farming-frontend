import type { MasterOption, VarietySeedSize } from '@/features/masters/api/types'
import type { NamedRecord } from '@/features/seed-contracts/api/types'
import type { SeedRequisition } from '@/features/seed-requisitions/api/types'
import type { SeedDispatch, SeedDispatchLine } from '../api/types'

/** A seed size the season offers for a variety. */
export type SizeOption = NamedRecord & {
  varietyId: string
  /** `null` when no rate has been set, so its bags cannot be turned into acres. */
  bagsPerAcre: number | null
  isActive: boolean
}

export const toSizeOption = (row: VarietySeedSize): SizeOption => ({
  id: row.seedSizeId,
  name: row.seedSize.name,
  varietyId: row.varietyId,
  bagsPerAcre: row.seedBagsPerAcre > 0 ? row.seedBagsPerAcre : null,
  isActive: row.isActive,
})

export type DispatchMasters = {
  facilities: MasterOption[]
  generations: MasterOption[]
  sizes: SizeOption[]
}

/** An approved requisition with acres or bags (depending on `unit`) still to send. */
export type DispatchableRequisition = SeedRequisition & { remaining: number }

/** What the truck carries for one requisition. */
export type DispatchLoad = { requisition: DispatchableRequisition; lines: SeedDispatchLine[] }

const round2 = (value: number) => Math.round(value * 100) / 100

const acresFor = (bags: number, bagsPerAcre: number) => round2(bags / bagsPerAcre)

/** Whole bags that cover `acres`, half a bag rounding up. */
export const bagsFor = (acres: number, bagsPerAcre: number) => Math.max(0, Math.round(acres * bagsPerAcre))

export const acresOfLines = (
  lines: ReadonlyArray<{ bags: number; bagsPerAcre: number | null }>,
) =>
  round2(
    lines.reduce(
      (sum, { bags, bagsPerAcre }) => sum + (bagsPerAcre ? acresFor(bags, bagsPerAcre) : 0),
      0,
    ),
  )

/** Approved requisitions that can still take at least one bag. */
export function dispatchableRequisitions(
  requisitions: ReadonlyArray<SeedRequisition>,
  dispatches: ReadonlyArray<SeedDispatch>,
  sizes: ReadonlyArray<SizeOption>,
): DispatchableRequisition[] {
  const sent = new Map<string, SeedDispatchLine[]>()
  for (const { status, lines } of dispatches) {
    if (status === 'CANCELLED') continue
    for (const line of lines) {
      sent.set(line.requisitionId, [...(sent.get(line.requisitionId) ?? []), line])
    }
  }

  return requisitions.flatMap((requisition) => {
    if (requisition.status !== 'APPROVED') return []
    const lines = sent.get(requisition.id) ?? []
    if (requisition.unit === 'BAGS') {
      const remaining = requisition.requested - lines.reduce((sum, { bags }) => sum + bags, 0)
      return remaining > 0 ? [{ ...requisition, remaining }] : []
    }
    const remaining = round2(requisition.requested - acresOfLines(lines))
    if (remaining <= 0) return []
    // Rounding to whole bags can leave a sliver of an acre that no bag fits into.
    const rates = sizes.flatMap(({ varietyId, bagsPerAcre }) =>
      varietyId === requisition.variety.id && bagsPerAcre ? [bagsPerAcre] : [],
    )
    const isSpent = rates.length > 0 && rates.every((rate) => bagsFor(remaining, rate) === 0)
    return isSpent ? [] : [{ ...requisition, remaining }]
  })
}

/** Sizes on offer for a requisition; its own size stays on offer after it was retired. */
export const sizesFor = (requisition: SeedRequisition, sizes: ReadonlyArray<SizeOption>) =>
  sizes.filter(
    ({ id, varietyId, isActive }) =>
      varietyId === requisition.variety.id && (isActive || id === requisition.seedSize?.id),
  )

/** One row of the quantity panel, as typed. */
export type LineDraft = {
  key: string
  facilityId: string
  generationId: string
  seedSizeId: string
  bags: string
}

export const isComplete = ({ facilityId, generationId, seedSizeId, bags }: LineDraft) =>
  facilityId !== '' && generationId !== '' && seedSizeId !== '' && Number(bags) > 0

export type LineCheck = {
  bagsPerAcre: number | null
  /** The most bags this line can hold next to the others; `null` when it cannot be worked out. */
  maxBags: number | null
  isDuplicate: boolean
  isMissingRate: boolean
  isOver: boolean
}

export type DraftsCheck = {
  lines: LineCheck[]
  totalBags: number
  /** Acres or bags left on the requisition after this load. */
  left: number
  /** Why the load cannot be confirmed, or `null` when it can. */
  problem: string | null
}

/**
 * Checks the lines of one requisition together. Acre requisitions may go over by up to half a
 * bag, because acres rarely come out at whole bags.
 */
export function checkDrafts(
  { unit, remaining }: DispatchableRequisition,
  drafts: ReadonlyArray<LineDraft>,
  sizes: ReadonlyArray<SizeOption>,
): DraftsCheck {
  const isAcres = unit === 'ACRES'
  const rows = drafts.map((draft) => ({
    draft,
    bags: Number(draft.bags) || 0,
    bagsPerAcre: sizes.find(({ id }) => id === draft.seedSizeId)?.bagsPerAcre ?? null,
  }))
  const totalBags = rows.reduce((sum, { bags }) => sum + bags, 0)
  const usedAcres = acresOfLines(rows)
  const rates = rows.flatMap(({ bags, bagsPerAcre }) => (bags > 0 && bagsPerAcre ? [bagsPerAcre] : []))
  const halfBag = rates.length > 0 ? 0.5 / Math.min(...rates) + 0.005 * rates.length : 0
  const isOver = isAcres ? usedAcres - remaining > halfBag : totalBags > remaining

  const lines = rows.map((row, index): LineCheck => {
    const others = rows.filter((_, other) => other !== index)
    const { bagsPerAcre, draft } = row
    let maxBags: number | null = Math.max(0, remaining - (totalBags - row.bags))
    if (isAcres) {
      maxBags = bagsPerAcre ? bagsFor(remaining - acresOfLines(others), bagsPerAcre) : null
    }
    return {
      bagsPerAcre,
      maxBags,
      isDuplicate:
        draft.facilityId !== '' &&
        draft.generationId !== '' &&
        draft.seedSizeId !== '' &&
        others.some(
          ({ draft: other }) =>
            other.facilityId === draft.facilityId &&
            other.generationId === draft.generationId &&
            other.seedSizeId === draft.seedSizeId,
        ),
      isMissingRate: isAcres && draft.seedSizeId !== '' && bagsPerAcre === null,
      isOver: isOver && maxBags !== null && row.bags > maxBags,
    }
  })

  let problem: string | null = null
  if (lines.some(({ isMissingRate }) => isMissingRate)) {
    problem = 'Set the bags per acre for this seed size in Masters first.'
  } else if (!drafts.every(isComplete)) {
    problem = 'Fill in the facility, generation, seed size and bags on every line.'
  } else if (lines.some(({ isDuplicate }) => isDuplicate)) {
    problem = 'Two lines have the same facility, generation and seed size.'
  } else if (isOver) {
    problem = 'This is more than what remains on the requisition.'
  }

  return {
    lines,
    totalBags,
    left: Math.max(0, isAcres ? round2(remaining - usedAcres) : remaining - totalBags),
    problem,
  }
}
