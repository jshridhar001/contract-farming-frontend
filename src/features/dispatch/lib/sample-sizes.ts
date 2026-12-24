import { SAMPLE_RATES } from '../api/mock-data'
import type { SizeOption } from './dispatchable'

/** Sample rates keyed by variety name, matching the invented dispatch farmers. */
export const sampleSizeOptions = (): SizeOption[] =>
  Object.entries(SAMPLE_RATES).map(([key, bagsPerAcre]) => {
    const [varietyId, ...sizeParts] = key.split(' ')
    const name = sizeParts.join(' ')
    return { id: name, name, varietyId, bagsPerAcre, isActive: true }
  })
