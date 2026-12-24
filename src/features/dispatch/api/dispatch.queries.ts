import { queryOptions } from '@tanstack/react-query'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { mockDelay } from '@/lib/mock'
import { listSampleDispatches } from './mock-data'

export const dispatchKeys = {
  all: ['seed-dispatches'] as const,
  season: (farmingSeasonId: string) => [...dispatchKeys.all, farmingSeasonId] as const,
}

/** Every truck of a season with its lines, newest first. Sample data until the API exists. */
export const seedDispatchesQueryOptions = ({ id, startDate }: Pick<Season, 'id' | 'startDate'>) =>
  queryOptions({
    queryKey: dispatchKeys.season(id),
    queryFn: () => mockDelay(listSampleDispatches(id, Number(startDate.slice(0, 4)))),
  })
