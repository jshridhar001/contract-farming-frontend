import { queryOptions } from '@tanstack/react-query'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { mockDelay } from '@/lib/mock'
import { listTransfers } from './memory-transfers'

export const stockTransferKeys = {
  all: ['stock-transfers'] as const,
  season: (farmingSeasonId: string) => [...stockTransferKeys.all, farmingSeasonId] as const,
}

/** Production snapshot plus transfers added in this session. No API call. */
export const stockTransfersQueryOptions = ({
  id,
  startDate,
  endDate,
}: Pick<Season, 'id' | 'startDate' | 'endDate'>) =>
  queryOptions({
    queryKey: stockTransferKeys.season(id),
    queryFn: () => mockDelay(listTransfers(id, startDate, endDate)),
  })
