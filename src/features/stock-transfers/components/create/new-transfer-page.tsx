import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, CircleAlert, Lock } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { SeasonGate } from '@/components/shared/season-gate'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button, buttonVariants } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { rosterQueryOptions } from '@/features/farmers/api/farmers.queries'
import {
  masterListQueryOptions,
  masterOptionsQueryOptions,
} from '@/features/masters/api/masters.queries'
import type { VarietySeedSize } from '@/features/masters/api/types'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { useSelectedSeason } from '@/stores/session-store'
import { TransferForm } from './transfer-form'

export function NewTransferPage() {
  const selectedSeason = useSelectedSeason()

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-start gap-2">
        <Link
          to="/admin/stock-transfers"
          className={buttonVariants({ variant: 'ghost', size: 'sm', className: '-ml-2' })}
        >
          <ArrowLeft data-icon="inline-start" />
          Back to stock transfers
        </Link>
        <PageHeader
          title="New transfer"
          description={`Move bags from one farmer to another in season ${selectedSeason}.`}
        />
      </div>
      <SeasonGate missingDescription="Stock transfers belong to a season. Create the season to start recording them.">
        {(season) =>
          season.isActive ? (
            <SeasonTransferForm season={season} />
          ) : (
            <Alert>
              <Lock />
              <AlertTitle>Season {season.name} is inactive</AlertTitle>
              <AlertDescription>
                Its transfers can be viewed, but new ones cannot be added.
              </AlertDescription>
            </Alert>
          )
        }
      </SeasonGate>
    </div>
  )
}

function SeasonTransferForm({ season }: { season: Season }) {
  const roster = useQuery(rosterQueryOptions(season.id))
  const sizes = useQuery(
    masterListQueryOptions<VarietySeedSize>('variety-seed-sizes', { farmingSeasonId: season.id }),
  )
  const generations = useQuery(masterOptionsQueryOptions('generations'))

  if (!roster.data || !sizes.data || !generations.data) {
    const queries = [roster, sizes, generations]
    const error = queries.find((query) => query.error)?.error
    if (!error) {
      return (
        <div className="flex flex-col gap-4" role="status" aria-label="Loading the transfer form">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      )
    }
    const isFetching = queries.some((query) => query.isFetching)
    return (
      <div className="flex flex-col items-start gap-3">
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Could not load the transfer form</AlertTitle>
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
        <Button
          variant="outline"
          disabled={isFetching}
          onClick={() => {
            for (const query of queries) if (query.error) void query.refetch()
          }}
        >
          {isFetching ? 'Trying again…' : 'Try again'}
        </Button>
      </div>
    )
  }

  return (
    <TransferForm
      season={season}
      roster={roster.data}
      masters={{ sizes: sizes.data, generations: generations.data }}
    />
  )
}
