import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { SprayScheduleRow } from '../api/types'
import { LATE_BLIGHT_LABELS, doneLabel, dueLabel, rowStatus } from '../lib/schedule'
import { ScheduleStatusBadge } from './schedule-status-badge'

export function SprayScheduleTable({ rows }: { rows: SprayScheduleRow[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-12">No.</TableHead>
          <TableHead>Due date</TableHead>
          <TableHead>Date done</TableHead>
          <TableHead>Work</TableHead>
          <TableHead>Blight seen</TableHead>
          <TableHead className="min-w-32">Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell className="tabular-nums">{row.number}</TableCell>
            <TableCell>{dueLabel(row)}</TableCell>
            <TableCell>{row.dateDone ? doneLabel(row.dateDone) : '–'}</TableCell>
            <TableCell className="font-medium">{row.work}</TableCell>
            <TableCell>
              {row.blightSeen ? LATE_BLIGHT_LABELS[row.blightSeen] : '–'}
            </TableCell>
            <TableCell className="whitespace-nowrap">
              <ScheduleStatusBadge status={rowStatus(row)} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
