import {
  ArrowRight,
  Ban,
  CirclePause,
  CirclePlay,
  History,
  LogOut,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  UserRound,
  type LucideIcon,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { localDayKey } from '@/features/farmers/components/farmer-table/labels'
import { formatDate, formatTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { ActivityChanges, ActivityEntry, HistoryAction } from '../api/types'
import { ENTITY_LABELS, fieldLabel, formatChangeValue } from '../lib/labels'

const ACTION_STYLES: Record<HistoryAction, { icon: LucideIcon; className: string }> = {
  CREATE: { icon: Plus, className: 'bg-success/10 text-success dark:bg-success/20' },
  UPDATE: { icon: Pencil, className: 'bg-info/10 text-info dark:bg-info/20' },
  DEACTIVATE: { icon: CirclePause, className: 'bg-warning/10 text-warning dark:bg-warning/20' },
  REACTIVATE: { icon: CirclePlay, className: 'bg-success/10 text-success dark:bg-success/20' },
  DELETE: {
    icon: Trash2,
    className: 'bg-destructive/10 text-destructive dark:bg-destructive/20',
  },
  BAN: { icon: Ban, className: 'bg-destructive/10 text-destructive dark:bg-destructive/20' },
  UNBAN: { icon: ShieldCheck, className: 'bg-success/10 text-success dark:bg-success/20' },
  IMPERSONATE: { icon: UserRound, className: 'bg-warning/10 text-warning dark:bg-warning/20' },
  LOGOUT: { icon: LogOut, className: 'bg-muted text-muted-foreground' },
}

/** Entries arrive newest first, so each day is one unbroken run. */
function groupByDay(entries: ReadonlyArray<ActivityEntry>) {
  const days = new Map<string, ActivityEntry[]>()
  for (const entry of entries) {
    const day = localDayKey(entry.createdAt)
    days.set(day, [...(days.get(day) ?? []), entry])
  }
  return [...days]
}

type ActivityFeedProps = {
  entries: ReadonlyArray<ActivityEntry>
  /** Omit where every entry is about the same record. */
  onShowRecord?: (entry: ActivityEntry) => void
}

/** Changes grouped by day, each with its before and after values. */
export function ActivityFeed({ entries, onShowRecord }: ActivityFeedProps) {
  return (
    <div className="flex flex-col">
      {groupByDay(entries).map(([day, dayEntries]) => (
        <section key={day} aria-label={formatDate(day)}>
          <h3 className="border-y bg-muted/50 px-4 py-2 text-xs font-medium text-muted-foreground tabular-nums">
            {formatDate(day)}
          </h3>
          <ul className="divide-y">
            {dayEntries.map((entry) => (
              <FeedEntry key={entry.id} entry={entry} onShowRecord={onShowRecord} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

function FeedEntry({
  entry,
  onShowRecord,
}: {
  entry: ActivityEntry
  onShowRecord: ActivityFeedProps['onShowRecord']
}) {
  const { icon: Icon, className } = ACTION_STYLES[entry.action]

  return (
    <li className="flex gap-3 p-4">
      <div
        className={cn('flex size-8 shrink-0 items-center justify-center rounded-full', className)}
      >
        <Icon className="size-4" aria-hidden />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-col gap-1">
          <p className="text-sm wrap-break-word">{entry.summary}</p>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">
              {entry.actor?.name ?? 'Unknown user'}
            </span>
            <time dateTime={entry.createdAt} className="tabular-nums">
              {formatTime(entry.createdAt)}
            </time>
            {onShowRecord && <Badge variant="secondary">{ENTITY_LABELS[entry.entityType]}</Badge>}
          </p>
        </div>
        {entry.changes && <ChangeList changes={entry.changes} />}
      </div>
      {onShowRecord && entry.entityId && (
        <Button
          variant="ghost"
          size="icon-sm"
          title="Full history of this record"
          aria-label={`Full history of this record: ${entry.summary}`}
          onClick={() => onShowRecord(entry)}
        >
          <History />
        </Button>
      )}
    </li>
  )
}

function ChangeList({ changes }: { changes: ActivityChanges }) {
  const fields = Object.entries(changes)
  if (fields.length === 0) return null

  return (
    <dl className="flex flex-col gap-2 rounded-lg bg-muted/50 px-3 py-2 text-sm">
      {fields.map(([field, { from, to }]) => (
        <div key={field} className="grid gap-x-4 gap-y-0.5 sm:grid-cols-[10rem_minmax(0,1fr)]">
          <dt className="text-muted-foreground">{fieldLabel(field)}</dt>
          <dd className="flex min-w-0 flex-wrap items-center gap-x-2 tabular-nums">
            <span className="min-w-0 wrap-break-word text-muted-foreground">
              {formatChangeValue(field, from)}
            </span>
            <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" aria-label="to" />
            <span className="min-w-0 font-medium wrap-break-word">
              {formatChangeValue(field, to)}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  )
}
