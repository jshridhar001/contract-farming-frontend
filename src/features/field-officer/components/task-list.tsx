import { ListChecks } from 'lucide-react'
import { StatusBadge } from '@/components/shared/status-badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDate } from '@/lib/format'
import { TASK_ACTIVITY_LABELS, type FieldTask } from '../api/mock-data'
import { isTaskOverdue } from '../lib/tasks'

export function TaskList({ tasks }: { tasks: FieldTask[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Tasks due</CardTitle>
        <CardDescription>Open tasks on your plantations, overdue first.</CardDescription>
      </CardHeader>
      <CardContent>
        {tasks.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-8 text-sm text-muted-foreground">
            <ListChecks className="size-6" aria-hidden />
            No open tasks. You are all caught up.
          </div>
        ) : (
          <ul className="flex flex-col divide-y">
            {tasks.map((task) => {
              const overdue = isTaskOverdue(task)
              return (
                <li key={task.id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="flex min-w-0 flex-col gap-1">
                    <span className="font-medium">{TASK_ACTIVITY_LABELS[task.activity]}</span>
                    <span className="truncate text-sm text-muted-foreground">
                      {task.farmer} · {task.field}
                    </span>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <StatusBadge status={overdue ? 'OVERDUE' : task.status} />
                    <span className="font-secondary text-xs text-muted-foreground tabular-nums">
                      Due {formatDate(task.dueDate)}
                    </span>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
