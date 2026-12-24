import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, CircleAlert, Lock } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { SeasonGate } from '@/components/shared/season-gate'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button, buttonVariants } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  masterListQueryOptions,
  masterOptionsQueryOptions,
} from '@/features/masters/api/masters.queries'
import type { VarietySeedSize } from '@/features/masters/api/types'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { seedRequisitionsQueryOptions } from '@/features/seed-requisitions/api/seed-requisitions.queries'
import { useSelectedSeason } from '@/stores/session-store'
import { seedDispatchesQueryOptions } from '../../api/dispatch.queries'
import { dispatchableRequisitions, toSizeOption } from '../../lib/dispatchable'
import { DispatchForm } from './dispatch-form'

export function NewDispatchPage() {
  const selectedSeason = useSelectedSeason()

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-start gap-2">
        <Link
          to="/admin/dispatch"
          className={buttonVariants({ variant: 'ghost', size: 'sm', className: '-ml-2' })}
        >
          <ArrowLeft data-icon="inline-start" />
          Back to dispatches
        </Link>
        <PageHeader
          title="New dispatch"
          description={`Load a truck with seed for approved requisitions of season ${selectedSeason}.`}
        />
      </div>
      <SeasonGate missingDescription="Seed dispatches belong to a season. Create the season to start recording them.">
        {(season) =>
          season.isActive ? (
            <SeasonDispatchForm season={season} />
          ) : (
            <Alert>
              <Lock />
              <AlertTitle>Season {season.name} is inactive</AlertTitle>
              <AlertDescription>
                Its dispatches can be viewed, but new ones cannot be added.
              </AlertDescription>
            </Alert>
          )
        }
      </SeasonGate>
    </div>
  )
}

function SeasonDispatchForm({ season }: { season: Season }) {
  const requisitions = useQuery(seedRequisitionsQueryOptions(season.id))
  const dispatches = useQuery(seedDispatchesQueryOptions(season.id))
  const sizes = useQuery(
    masterListQueryOptions<VarietySeedSize>('variety-seed-sizes', { farmingSeasonId: season.id }),
  )
  const facilities = useQuery(masterOptionsQueryOptions('facilities'))
  const generations = useQuery(masterOptionsQueryOptions('generations'))

  if (
    !requisitions.data ||
    !dispatches.data ||
    !sizes.data ||
    !facilities.data ||
    !generations.data
  ) {
    const queries = [requisitions, dispatches, sizes, facilities, generations]
    const error = queries.find((query) => query.error)?.error
    if (!error) {
      return (
        <div className="flex flex-col gap-4" role="status" aria-label="Loading the dispatch form">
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
          <AlertTitle>Could not load the dispatch form</AlertTitle>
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

  const sizeOptions = sizes.data.map(toSizeOption)
  return (
    <DispatchForm
      season={season}
      requisitions={dispatchableRequisitions(requisitions.data, dispatches.data, sizeOptions)}
      masters={{ facilities: facilities.data, generations: generations.data, sizes: sizeOptions }}
    />
  )
}
