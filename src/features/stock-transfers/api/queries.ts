import { queryOptions } from '@tanstack/react-query'
import { getData } from '@/lib/api-client'
import type { StockTransfer } from './types'

export const STOCK_TRANSFERS_BASE = '/api/v1/stock-transfers'

export const stockTransferKeys = {
  all: ['stock-transfers'] as const,
  season: (farmingSeasonId: string) => [...stockTransferKeys.all, farmingSeasonId] as const,
}

/** Every stock transfer of a season, newest date first. */
export const stockTransfersQueryOptions = ({ id }: { id: string }) =>
  queryOptions({
    queryKey: stockTransferKeys.season(id),
    queryFn: () =>
      getData<StockTransfer[]>(STOCK_TRANSFERS_BASE, { params: { farmingSeasonId: id } }),
  })
