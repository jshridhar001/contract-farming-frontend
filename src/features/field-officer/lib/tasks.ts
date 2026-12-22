import type { FieldTask } from '../api/mock-data'

const OPEN_STATUSES = new Set<FieldTask['status']>(['PENDING', 'IN_PROGRESS'])

/** Overdue is not stored: a task is overdue when it is still open and its due date has passed. */
export function isTaskOverdue(task: FieldTask, today = new Date().toISOString().slice(0, 10)) {
  return OPEN_STATUSES.has(task.status) && task.dueDate < today
}

export function isTaskOpen(task: FieldTask) {
  return OPEN_STATUSES.has(task.status)
}
