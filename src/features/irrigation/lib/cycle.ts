import type { FieldIrrigation } from '../api/types'

/** The next unused cycle on a field. Cycle numbers start at 1. */
export function nextIrrigationCycle(irrigations: ReadonlyArray<FieldIrrigation>, fieldId: string) {
  const highest = irrigations
    .filter((row) => row.field.id === fieldId)
    .reduce((max, row) => Math.max(max, row.cycleNumber), 0)
  return highest + 1
}
