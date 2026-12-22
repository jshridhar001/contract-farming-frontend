import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CircleAlert, Plus, Trash2 } from 'lucide-react'
import { useAppForm } from '@/components/form/form-hook'
import { DataTable } from '@/components/shared/data-table/data-table'
import { createAppColumnHelper } from '@/components/shared/data-table/table-hook'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { FieldGroup } from '@/components/ui/field'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { formatDate, formatNumber } from '@/lib/format'
import {
  deleteTaskScheduleMutationOptions,
  upsertTaskScheduleMutationOptions,
} from '../api/masters.mutations'
import { taskSchedulesQueryOptions } from '../api/masters.queries'
import type { TaskScheduleSetting } from '../api/types'
import { taskScheduleSchema, type TaskScheduleValues } from '../schemas'

type FormTarget = { mode: 'create' } | { mode: 'edit'; setting: TaskScheduleSetting }

const helper = createAppColumnHelper<TaskScheduleSetting>()

export function TaskScheduleTab({ season }: { season: Season }) {
  const queryClient = useQueryClient()
  const { data, isPending, isError, error } = useQuery(taskSchedulesQueryOptions(season.id))
  const remove = useMutation(deleteTaskScheduleMutationOptions(queryClient))
  const [formTarget, setFormTarget] = useState<FormTarget | null>(null)
  const [removeTarget, setRemoveTarget] = useState<TaskScheduleSetting | null>(null)

  const columns = helper.columns([
    helper.accessor('key', {
      header: 'Schedule key',
      sortFn: 'text',
      cell: ({ getValue }) => <span className="font-mono text-sm">{getValue()}</span>,
    }),
    helper.accessor('days', {
      header: 'Days',
      sortFn: 'basic',
      meta: { align: 'end' },
      cell: ({ getValue }) => formatNumber(getValue()),
    }),
    helper.accessor('updatedAt', {
      header: 'Last updated',
      sortFn: 'basic',
      cell: ({ getValue }) => formatDate(getValue()),
    }),
    helper.display({
      id: 'actions',
      header: () => <span className="sr-only">Actions</span>,
      meta: { align: 'end' },
      cell: ({ row }) => (
        <div className="flex items-center justify-end gap-1 font-sans">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setFormTarget({ mode: 'edit', setting: row.original })}
          >
            Edit
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Remove override ${row.original.key}`}
            onClick={() => setRemoveTarget(row.original)}
          >
            <Trash2 />
          </Button>
        </div>
      ),
    }),
  ])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="font-heading text-lg font-semibold tracking-tight">
            Task schedule
            <span className="font-normal text-muted-foreground"> · Season {season.name}</span>
          </h2>
          <p className="text-sm text-muted-foreground">
            Day offsets used to schedule field tasks, e.g. <code>ROUGING_OCT</code>. Keys without
            an override here use the application default.
          </p>
        </div>
        <Button className="shrink-0" onClick={() => setFormTarget({ mode: 'create' })}>
          <Plus aria-hidden />
          Add override
        </Button>
      </div>

      {isError ? (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Could not load the task schedule</AlertTitle>
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      ) : (
        <DataTable
          columns={columns}
          data={data ?? []}
          getRowId={(row) => row.key}
          isLoading={isPending}
          emptyMessage="No overrides for this season. Every task uses the application default."
        />
      )}

      <Dialog
        open={formTarget !== null}
        onOpenChange={(open) => {
          if (!open) setFormTarget(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          {formTarget && (
            <TaskScheduleForm
              key={formTarget.mode === 'edit' ? formTarget.setting.key : 'create'}
              season={season}
              target={formTarget}
              onDone={() => setFormTarget(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={removeTarget !== null}
        onOpenChange={(open) => {
          if (!open && !remove.isPending) setRemoveTarget(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-destructive/10 text-destructive dark:bg-destructive/20">
              <Trash2 />
            </AlertDialogMedia>
            <AlertDialogTitle>Remove override {removeTarget?.key}?</AlertDialogTitle>
            <AlertDialogDescription>
              Tasks for season {season.name} will use the application default for this key again.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={remove.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={remove.isPending}
              onClick={() => {
                if (!removeTarget) return
                remove.mutate(
                  { farmingSeasonId: season.id, key: removeTarget.key },
                  { onSuccess: () => setRemoveTarget(null) },
                )
              }}
            >
              {remove.isPending ? 'Removing…' : 'Remove'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

type TaskScheduleFormProps = {
  season: Season
  target: FormTarget
  onDone: () => void
}

function TaskScheduleForm({ season, target, onDone }: TaskScheduleFormProps) {
  const queryClient = useQueryClient()
  const upsert = useMutation(upsertTaskScheduleMutationOptions(queryClient))
  const isEdit = target.mode === 'edit'

  const form = useAppForm({
    defaultValues: (isEdit
      ? { key: target.setting.key, days: String(target.setting.days) }
      : { key: '', days: '' }) satisfies TaskScheduleValues,
    validators: { onSubmit: taskScheduleSchema },
    onSubmit: async ({ value }) => {
      const saved = await upsert
        .mutateAsync({
          farmingSeasonId: season.id,
          key: value.key.trim().toUpperCase(),
          days: Number(value.days.trim()),
        })
        .catch(() => null)
      if (saved) onDone()
    },
  })

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <DialogHeader>
        <DialogTitle>{isEdit ? 'Edit override' : 'Add override'}</DialogTitle>
        <DialogDescription>
          {isEdit
            ? `Change the days for ${target.setting.key} in season ${season.name}.`
            : `Override a schedule default for season ${season.name}. Saving an existing key updates it.`}
        </DialogDescription>
      </DialogHeader>

      <FieldGroup>
        {upsert.isError && (
          <Alert variant="destructive">
            <CircleAlert />
            <AlertTitle>Could not save</AlertTitle>
            <AlertDescription>{upsert.error.message}</AlertDescription>
          </Alert>
        )}
        <form.AppField name="key">
          {(field) => (
            <field.TextField
              label="Schedule key"
              placeholder="ROUGING_OCT"
              autoComplete="off"
              maxLength={100}
              className="font-mono uppercase"
              disabled={isEdit}
              description={isEdit ? 'Cannot be changed. Remove the override to use a different key.' : undefined}
            />
          )}
        </form.AppField>
        <form.AppField name="days">
          {(field) => (
            <field.TextField
              label="Days"
              placeholder="30"
              inputMode="numeric"
              autoComplete="off"
              description="Whole number from 1 to 366."
            />
          )}
        </form.AppField>
      </FieldGroup>

      <DialogFooter>
        <DialogClose render={<Button variant="outline" type="button" />}>Cancel</DialogClose>
        <form.AppForm>
          <form.SubmitButton pendingLabel="Saving…">
            {isEdit ? 'Save changes' : 'Add override'}
          </form.SubmitButton>
        </form.AppForm>
      </DialogFooter>
    </form>
  )
}
