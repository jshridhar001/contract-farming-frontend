import { useInfiniteQuery } from '@tanstack/react-query'
import { CircleAlert, History } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { recordHistoryQueryOptions } from '../api/activity-log.queries'
import type { HistoryModule } from '../api/types'
import { ActivityFeed } from './activity-feed'

export type HistoryTarget = {
  module: HistoryModule
  entityId: string
  /** What the record is, such as "Seed contract". */
  noun: string
  /** Which one it is, when that is known where the history was opened. */
  name?: string
}

type HistorySheetProps = {
  /** `null` while closed. */
  target: HistoryTarget | null
  onClose: () => void
}

/** Every recorded change to one record. */
export function HistorySheet({ target, onClose }: HistorySheetProps) {
  return (
    <Sheet
      open={target !== null}
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      <SheetContent
        side="right"
        className="gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-xl"
      >
        {target && (
          <>
            <SheetHeader className="pr-12">
              <SheetTitle>{target.noun} history</SheetTitle>
              <SheetDescription>
                {target.name ?? 'Every recorded change to this record, newest first.'}
              </SheetDescription>
            </SheetHeader>
            <div className="min-h-0 flex-1 overflow-y-auto border-t">
              <RecordHistory target={target} />
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

function RecordHistory({ target }: { target: HistoryTarget }) {
  const history = useInfiniteQuery(recordHistoryQueryOptions(target.module, target.entityId))

  if (!history.data) {
    if (!history.error) {
      return (
        <div className="flex flex-col gap-3 p-4" role="status" aria-label="Loading history">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      )
    }
    return (
      <div className="flex flex-col items-start gap-3 p-4">
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Could not load the history</AlertTitle>
          <AlertDescription>{history.error.message}</AlertDescription>
        </Alert>
        <Button
          variant="outline"
          disabled={history.isFetching}
          onClick={() => void history.refetch()}
        >
          {history.isFetching ? 'Trying again…' : 'Try again'}
        </Button>
      </div>
    )
  }

  const entries = history.data.pages.flatMap(({ items }) => items)
  if (entries.length === 0) {
    return (
      <Empty className="py-16">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <History />
          </EmptyMedia>
          <EmptyTitle>No changes recorded</EmptyTitle>
          <EmptyDescription>
            Changes to this record will appear here. Anything changed before history was kept is not
            listed.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <>
      <ActivityFeed entries={entries} />
      {history.hasNextPage && (
        <div className="border-t p-4">
          <Button
            variant="outline"
            className="w-full"
            disabled={history.isFetchingNextPage}
            onClick={() => void history.fetchNextPage()}
          >
            {history.isFetchingNextPage ? 'Loading…' : 'Show older changes'}
          </Button>
        </div>
      )}
    </>
  )
}
