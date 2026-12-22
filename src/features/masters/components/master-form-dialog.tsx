import { useMutation, useQueryClient } from '@tanstack/react-query'
import { CircleAlert } from 'lucide-react'
import { useAppForm } from '@/components/form/form-hook'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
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
import {
  createMasterMutationOptions,
  updateMasterMutationOptions,
} from '../api/masters.mutations'
import type { MasterRecord } from '../api/types'
import { buildFormSchema, dependentsOf, emptyValues, toPayload } from '../lib/fields'
import type { MasterResource } from '../lib/resource'
import { MasterOptionsField } from './master-options-field'

export type MasterFormTarget<TRow> = { mode: 'create' } | { mode: 'edit'; row: TRow }

type MasterFormDialogProps<TRow extends MasterRecord> = {
  resource: MasterResource<TRow>
  target: MasterFormTarget<TRow> | null
  season?: Season
  onClose: () => void
}

export function MasterFormDialog<TRow extends MasterRecord>({
  resource,
  target,
  season,
  onClose,
}: MasterFormDialogProps<TRow>) {
  return (
    <Dialog
      open={target !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        {target && (
          <MasterForm
            key={target.mode === 'edit' ? target.row.id : 'create'}
            resource={resource}
            target={target}
            season={season}
            onDone={onClose}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

type MasterFormProps<TRow extends MasterRecord> = {
  resource: MasterResource<TRow>
  target: MasterFormTarget<TRow>
  season?: Season
  onDone: () => void
}

function MasterForm<TRow extends MasterRecord>({
  resource,
  target,
  season,
  onDone,
}: MasterFormProps<TRow>) {
  const queryClient = useQueryClient()
  const create = useMutation(createMasterMutationOptions(queryClient, resource.key, resource.label))
  const update = useMutation(updateMasterMutationOptions(queryClient, resource.key, resource.label))
  const mutation = target.mode === 'edit' ? update : create
  const original = target.mode === 'edit' ? resource.toValues(target.row) : undefined
  const currentLabels = target.mode === 'edit' ? (resource.toLabels?.(target.row) ?? {}) : {}
  const noun = resource.label.toLowerCase()

  const form = useAppForm({
    defaultValues: original ?? emptyValues(resource.fields),
    validators: { onSubmit: buildFormSchema(resource.fields) },
    onSubmit: async ({ value }) => {
      if (target.mode === 'edit') {
        const changes = toPayload(resource.fields, value, original)
        if (Object.keys(changes).length === 0) {
          onDone()
          return
        }
        const saved = await update.mutateAsync({ id: target.row.id, changes }).catch(() => null)
        if (saved) onDone()
        return
      }
      const body = toPayload(resource.fields, value)
      if (resource.seasonScoped && season) body.farmingSeasonId = season.id
      const saved = await create.mutateAsync(body).catch(() => null)
      if (saved) onDone()
    },
  })

  const clearDependents = (name: string) => {
    for (const dependent of dependentsOf(resource.fields, name)) {
      form.setFieldValue(dependent, '')
    }
  }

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
        <DialogTitle>
          {target.mode === 'edit' ? `Edit ${noun}` : `Add ${noun}`}
        </DialogTitle>
        <DialogDescription>
          {target.mode === 'edit'
            ? `Update ${resource.describe(target.row)}.`
            : season && resource.seasonScoped
              ? `Add a ${noun} for season ${season.name}.`
              : `Add a new ${noun}.`}
        </DialogDescription>
      </DialogHeader>

      <FieldGroup>
        {mutation.isError && (
          <Alert variant="destructive">
            <CircleAlert />
            <AlertTitle>Could not save</AlertTitle>
            <AlertDescription>{mutation.error.message}</AlertDescription>
          </Alert>
        )}
        <form.Subscribe selector={(state) => state.values}>
          {(values) =>
            resource.fields.map((def) => {
              const locked = target.mode === 'edit' && def.createOnly === true
              const description = locked ? 'Cannot be changed after it is created.' : def.description
              return (
                <form.AppField
                  key={def.name}
                  name={def.name}
                  listeners={{ onChange: () => clearDependents(def.name) }}
                >
                  {(field) => {
                    switch (def.kind) {
                      case 'text':
                        return (
                          <field.TextField
                            label={def.label}
                            placeholder={def.placeholder}
                            maxLength={def.maxLength}
                            inputMode={def.inputMode}
                            autoComplete="off"
                            disabled={locked}
                            description={description}
                            className={def.uppercase ? 'uppercase' : undefined}
                          />
                        )
                      case 'number':
                        return (
                          <field.TextField
                            label={def.label}
                            placeholder={def.placeholder}
                            inputMode={def.integer ? 'numeric' : 'decimal'}
                            autoComplete="off"
                            disabled={locked}
                            description={description}
                          />
                        )
                      case 'choice':
                        return (
                          <field.SelectField
                            label={def.label}
                            options={def.choices}
                            placeholder={`Choose ${def.label.toLowerCase()}`}
                            disabled={locked}
                            description={description}
                          />
                        )
                      case 'options':
                        return (
                          <MasterOptionsField
                            label={def.label}
                            resource={def.resource}
                            params={def.params ? def.params(values) : {}}
                            required={def.required}
                            disabled={locked}
                            description={description}
                            waitingMessage={def.waitingMessage}
                            currentLabel={currentLabels[def.name]}
                          />
                        )
                    }
                  }}
                </form.AppField>
              )
            })
          }
        </form.Subscribe>
      </FieldGroup>

      <DialogFooter>
        <DialogClose render={<Button variant="outline" type="button" />}>Cancel</DialogClose>
        <form.AppForm>
          <form.SubmitButton pendingLabel="Saving…">
            {target.mode === 'edit' ? 'Save changes' : `Add ${noun}`}
          </form.SubmitButton>
        </form.AppForm>
      </DialogFooter>
    </form>
  )
}
