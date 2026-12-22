import type { ReactNode } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CalendarPlus, Landmark } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  createSeasonMutationOptions,
  seasonStartYear,
  seasonsQueryOptions,
  type Season,
} from '@/features/seasons/api/seasons.queries'
import { useSelectedSeason } from '@/stores/session-store'

type SeasonGateProps = {
  /** Why the screen needs the season, shown when it has not been created yet. */
  missingDescription: string
  children: (season: Season) => ReactNode
}

/** Renders `children` once the season picked in the header exists in the database. */
export function SeasonGate({ missingDescription, children }: SeasonGateProps) {
  const queryClient = useQueryClient()
  const selectedName = useSelectedSeason()
  const { data: seasons, isPending, isError, error } = useQuery(seasonsQueryOptions())
  const create = useMutation(createSeasonMutationOptions(queryClient))

  if (isPending) return <Skeleton className="h-64 w-full rounded-xl" />

  const season = seasons?.find((candidate) => candidate.name === selectedName)
  if (season) return <div key={season.id}>{children(season)}</div>

  const startYear = seasonStartYear(selectedName)
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl px-6 py-16 text-center ring-1 ring-foreground/10">
      <Landmark className="size-8 text-muted-foreground" aria-hidden />
      <div className="flex flex-col gap-1">
        <h2 className="font-heading text-lg font-semibold">
          {isError ? 'Could not load seasons' : `Season ${selectedName} is not set up yet`}
        </h2>
        <p className="max-w-md text-sm text-muted-foreground">
          {isError ? error.message : missingDescription}
        </p>
      </div>
      {!isError && startYear !== undefined && (
        <Button disabled={create.isPending} onClick={() => create.mutate(startYear)}>
          <CalendarPlus aria-hidden />
          {create.isPending ? 'Creating…' : `Create season ${selectedName}`}
        </Button>
      )}
    </div>
  )
}
