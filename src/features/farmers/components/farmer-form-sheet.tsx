import type { ReactNode } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CircleAlert, Landmark, MapPin, UserRound, UsersRound } from 'lucide-react'
import { toast } from 'sonner'
import { useAppForm } from '@/components/form/form-hook'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldTitle,
} from '@/components/ui/field'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { masterOptionsQueryOptions } from '@/features/masters/api/masters.queries'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { createFarmerMutationOptions, updateFarmerMutationOptions } from '../api/farmers.mutations'
import {
  familyOptionsQueryOptions,
  farmerDetailsQueryOptions,
  villageOptionsQueryOptions,
} from '../api/farmers.queries'
import type { FarmerDetails, FarmerFamilyChoice, FarmerFields } from '../api/types'
import { farmerFormSchema, type FarmerFormValues } from '../schemas'
import { ComboboxField, type ComboboxFieldOption } from './combobox-field'
import { FormSection } from './farmer-form-section'

export type FarmerFormTarget = { mode: 'create' } | { mode: 'edit'; farmerId: string }

type FarmerFormSheetProps = {
  target: FarmerFormTarget | null
  /** The working season, when it has been created; new farmers can join it straight away. */
  season: Season | undefined
  onClose: () => void
}

export function FarmerFormSheet({ target, season, onClose }: FarmerFormSheetProps) {
  return (
    <Sheet
      open={target !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <SheetContent
        side="right"
        className="gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-xl"
      >
        {target?.mode === 'create' && <FarmerForm key="create" season={season} onDone={onClose} />}
        {target?.mode === 'edit' && (
          <EditFarmerForm key={target.farmerId} farmerId={target.farmerId} onDone={onClose} />
        )}
      </SheetContent>
    </Sheet>
  )
}

function FormHeader({ title, description }: { title: string; description: string }) {
  return (
    <SheetHeader className="border-b pr-12">
      <SheetTitle>{title}</SheetTitle>
      <SheetDescription>{description}</SheetDescription>
    </SheetHeader>
  )
}

function FormBody({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-muted/30 p-4">
      {children}
    </div>
  )
}

function EditFarmerForm({ farmerId, onDone }: { farmerId: string; onDone: () => void }) {
  const { data: farmer, isPending, isError, error } = useQuery(farmerDetailsQueryOptions(farmerId))

  if (farmer) return <FarmerForm farmer={farmer} onDone={onDone} />
  return (
    <>
      <FormHeader title="Edit farmer" description="Loading the farmer’s details…" />
      <FormBody>
        {isError ? (
          <Alert variant="destructive">
            <CircleAlert />
            <AlertTitle>Could not load the farmer</AlertTitle>
            <AlertDescription>{error.message}</AlertDescription>
          </Alert>
        ) : (
          isPending && (
            <>
              <Skeleton className="h-64 w-full rounded-xl" />
              <Skeleton className="h-32 w-full rounded-xl" />
              <Skeleton className="h-28 w-full rounded-xl" />
              <Skeleton className="h-48 w-full rounded-xl" />
            </>
          )
        )}
      </FormBody>
    </>
  )
}

const EMPTY_VALUES: FarmerFormValues = {
  name: '',
  accountNumber: '',
  mobileNumber: '',
  aadharNumber: '',
  panNumber: '',
  bankName: '',
  bankAccountNumber: '',
  ifscCode: '',
  villageId: '',
  stationId: '',
  familyMode: 'new',
  familyName: '',
  familyId: '',
  addToSeason: true,
}

const digitsOnly = (max: number) => (value: string) => value.replace(/\D/g, '').slice(0, max)

const upperCode = (max: number) => (value: string) =>
  value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, max)

/** Aadhaar reads as `1234 5678 9012`; the spaces are stripped before saving. */
const groupAadhaar = (value: string) => digitsOnly(12)(value).replace(/(\d{4})(?=\d)/g, '$1 ')

function valuesOf(farmer: FarmerDetails): FarmerFormValues {
  return {
    ...EMPTY_VALUES,
    name: farmer.name,
    accountNumber: farmer.accountNumber,
    mobileNumber: farmer.mobileNumber,
    aadharNumber: groupAadhaar(farmer.aadharNumber ?? ''),
    panNumber: farmer.panNumber ?? '',
    bankName: farmer.bankName,
    bankAccountNumber: farmer.bankAccountNumber,
    ifscCode: farmer.ifscCode,
    villageId: farmer.villageId,
    stationId: farmer.stationId,
    familyMode: 'keep',
    addToSeason: false,
  }
}

function familyChoiceOf(values: FarmerFormValues, farmerName: string): FarmerFamilyChoice | null {
  if (values.familyMode === 'new') {
    return { mode: 'new', name: values.familyName.trim() || farmerName }
  }
  if (values.familyMode === 'existing') return { mode: 'existing', familyId: values.familyId }
  return null
}

/** What happens to the family an edited farmer leaves. */
function leavingNote(farmer: FarmerDetails) {
  const others = farmer.family.members.filter((member) => member.id !== farmer.id).length
  if (others === 0) return `${farmer.family.name} has no other members, so it will be removed.`
  if (farmer.accountType === 'FAMILY_PRIMARY') {
    return `The longest-standing remaining member becomes the primary account of ${farmer.family.name}.`
  }
  return null
}

/** Normalises the form into what the API stores. */
function fieldsOf(values: FarmerFormValues): FarmerFields {
  return {
    name: values.name.trim(),
    accountNumber: values.accountNumber.trim(),
    mobileNumber: values.mobileNumber.trim(),
    aadharNumber: values.aadharNumber.replace(/\s/g, '') || null,
    panNumber: values.panNumber.trim().toUpperCase() || null,
    bankName: values.bankName.trim(),
    bankAccountNumber: values.bankAccountNumber.trim(),
    ifscCode: values.ifscCode.trim().toUpperCase(),
    stationId: values.stationId,
    villageId: values.villageId,
  }
}

function changedFields(next: FarmerFields, farmer: FarmerDetails) {
  const changes: Partial<FarmerFields> = {}
  for (const key of Object.keys(next) as Array<keyof FarmerFields>) {
    if (next[key] !== farmer[key]) Object.assign(changes, { [key]: next[key] })
  }
  return changes
}

/** Keeps a current value pickable after its record has been deactivated. */
function withCurrent(
  options: ComboboxFieldOption[],
  current: { id: string; name: string } | undefined,
) {
  if (!current || options.some((option) => option.value === current.id)) return options
  return [...options, { value: current.id, label: `${current.name} (inactive)` }]
}

const CODE_INPUT = 'tabular-nums tracking-wide'

type FarmerFormProps =
  | { farmer?: undefined; season: Season | undefined; onDone: () => void }
  | { farmer: FarmerDetails; season?: undefined; onDone: () => void }

function FarmerForm({ farmer, season, onDone }: FarmerFormProps) {
  const queryClient = useQueryClient()
  const create = useMutation(createFarmerMutationOptions(queryClient))
  const update = useMutation(updateFarmerMutationOptions(queryClient))
  const mutation = farmer ? update : create
  const canJoinSeason = !farmer && season?.isActive === true

  const { data: villages = [] } = useQuery(villageOptionsQueryOptions())
  const { data: stations = [] } = useQuery(masterOptionsQueryOptions('stations'))
  const { data: families = [] } = useQuery(familyOptionsQueryOptions())

  const stationNames = new Map(stations.map((station) => [station.id, station.name]))
  const villageOptions = withCurrent(
    villages.map((village) => ({
      value: village.id,
      label: village.name,
      hint: village.stationId ? stationNames.get(village.stationId) : undefined,
    })),
    farmer?.village,
  )
  const stationOptions = withCurrent(
    stations.map((station) => ({ value: station.id, label: station.name })),
    farmer?.station,
  )
  const familyOptions = families
    .filter((family) => family.id !== farmer?.family.id)
    .map((family) => ({
    value: family.id,
    label: family.name,
    hint: [
      family.primaryName && `Primary: ${family.primaryName}`,
      `${family.memberCount} ${family.memberCount === 1 ? 'member' : 'members'}`,
    ]
      .filter(Boolean)
      .join(' · '),
  }))

  const form = useAppForm({
    defaultValues: farmer ? valuesOf(farmer) : EMPTY_VALUES,
    validators: { onSubmit: farmerFormSchema },
    onSubmit: async ({ value }) => {
      const fields = fieldsOf(value)
      const family = familyChoiceOf(value, fields.name)
      if (farmer) {
        const changes = changedFields(fields, farmer)
        if (Object.keys(changes).length === 0 && !family) {
          onDone()
          return
        }
        const saved = await update
          .mutateAsync({ id: farmer.id, changes: { ...changes, ...(family ? { family } : {}) } })
          .catch(() => null)
        const change = saved?.familyChange
        if (change?.promotedPrimary) {
          toast.info(
            `${change.promotedPrimary.name} is now the primary account of ${change.previousFamilyName}`,
          )
        }
        if (saved) onDone()
        return
      }
      if (!family) return
      const saved = await create
        .mutateAsync({
          ...fields,
          family,
          ...(canJoinSeason && value.addToSeason && season ? { farmingSeasonId: season.id } : {}),
        })
        .catch(() => null)
      if (saved) onDone()
    },
  })

  return (
    <form
      noValidate
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <FormHeader
        title={farmer ? 'Edit farmer' : 'Add farmer'}
        description={
          farmer
            ? `Update ${farmer.name}’s details in the farmers master.`
            : 'Register a farmer in the farmers master. They can then be contracted in any season.'
        }
      />

      <FormBody>
        {mutation.isError && (
          <Alert variant="destructive">
            <CircleAlert />
            <AlertTitle>Could not save</AlertTitle>
            <AlertDescription>{mutation.error.message}</AlertDescription>
          </Alert>
        )}

        <FormSection
          icon={UserRound}
          title="Personal details"
          description="Who the farmer is and how to reach them"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <form.AppField name="name">
                {(field) => (
                  <field.TextField
                    label="Full name"
                    autoComplete="off"
                    maxLength={100}
                    placeholder="Gurpreet Kaur"
                  />
                )}
              </form.AppField>
            </div>
            <div className="sm:col-span-2">
              <form.AppField name="accountNumber">
                {(field) => (
                  <field.TextField
                    label="Account number"
                    description="The farmer’s account in this system, not their bank account."
                    autoComplete="off"
                    maxLength={30}
                    placeholder="CF-2026-101"
                    className={CODE_INPUT}
                  />
                )}
              </form.AppField>
            </div>
            <form.AppField name="mobileNumber">
              {(field) => (
                <field.TextField
                  label="Mobile number"
                  startAddon="+91"
                  format={digitsOnly(10)}
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={10}
                  placeholder="9814012345"
                  className={CODE_INPUT}
                />
              )}
            </form.AppField>
            <form.AppField name="aadharNumber">
              {(field) => (
                <field.TextField
                  label="Aadhaar (optional)"
                  format={groupAadhaar}
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={14}
                  placeholder="1234 5678 9012"
                  className={CODE_INPUT}
                />
              )}
            </form.AppField>
            <form.AppField name="panNumber">
              {(field) => (
                <field.TextField
                  label="PAN (optional)"
                  format={upperCode(10)}
                  autoComplete="off"
                  maxLength={10}
                  placeholder="ABCDE1234F"
                  className={CODE_INPUT}
                />
              )}
            </form.AppField>
          </div>
        </FormSection>

        <FormSection
          icon={MapPin}
          title="Location"
          description="The station fills in from the village when it has one"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <form.AppField
                name="villageId"
                listeners={{
                  onChange: ({ value }) => {
                    const stationId = villages.find((village) => village.id === value)?.stationId
                    if (stationId) form.setFieldValue('stationId', stationId)
                  },
                }}
              >
                {() => (
                  <ComboboxField
                    label="Village"
                    options={villageOptions}
                    placeholder="Search villages"
                    emptyMessage="No villages match. Add villages in Masters."
                  />
                )}
              </form.AppField>
            </div>
            <form.AppField name="stationId">
              {() => (
                <ComboboxField
                  label="Station"
                  options={stationOptions}
                  placeholder="Search stations"
                  emptyMessage="No stations match."
                />
              )}
            </form.AppField>
          </div>
        </FormSection>

        <FormSection
          icon={UsersRound}
          title="Family"
          description="Farmers in one family share a primary account"
        >
          <form.Subscribe selector={(state) => state.values.familyMode}>
            {(familyMode) => {
              const choice = (
                <div className="flex flex-col gap-4">
                  <form.Field name="familyMode">
                    {(field) => (
                      <RadioGroup
                        value={field.state.value}
                        onValueChange={(value) => {
                          if (value === 'new' || value === 'existing') field.handleChange(value)
                        }}
                        className="grid gap-3 sm:grid-cols-2"
                      >
                        <FamilyChoice
                          value="new"
                          title="New family"
                          description="This farmer becomes the primary account."
                        />
                        <FamilyChoice
                          value="existing"
                          title="Existing family"
                          description="Add this farmer as another member."
                        />
                      </RadioGroup>
                    )}
                  </form.Field>
                  {familyMode === 'new' && (
                    <form.AppField name="familyName">
                      {(field) => (
                        <field.TextField
                          label="Family name (optional)"
                          placeholder="Same as the farmer’s name"
                          autoComplete="off"
                          maxLength={100}
                        />
                      )}
                    </form.AppField>
                  )}
                  {familyMode === 'existing' && (
                    <form.AppField name="familyId">
                      {() => (
                        <ComboboxField
                          label="Family"
                          options={familyOptions}
                          placeholder="Search families"
                          emptyMessage="No families match."
                        />
                      )}
                    </form.AppField>
                  )}
                </div>
              )
              if (!farmer) return choice

              const memberCount = farmer.family.members.length
              if (familyMode === 'keep') {
                return (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/40 p-3">
                    <div className="flex min-w-0 flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium">{farmer.family.name}</span>
                        <Badge variant="outline">
                          {farmer.accountType === 'FAMILY_PRIMARY'
                            ? 'Primary account'
                            : 'Family member'}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {memberCount === 1
                          ? 'The only member of this family'
                          : `${memberCount} members in this family`}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => form.setFieldValue('familyMode', 'existing')}
                    >
                      Change family
                    </Button>
                  </div>
                )
              }

              const note = leavingNote(farmer)
              return (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm text-muted-foreground">
                      Moving out of{' '}
                      <span className="font-medium text-foreground">{farmer.family.name}</span>
                    </p>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => form.setFieldValue('familyMode', 'keep')}
                    >
                      Keep current family
                    </Button>
                  </div>
                  {choice}
                  {note && (
                    <Alert>
                      <CircleAlert />
                      <AlertDescription>{note}</AlertDescription>
                    </Alert>
                  )}
                </div>
              )
            }}
          </form.Subscribe>
        </FormSection>

        <FormSection
          icon={Landmark}
          title="Bank details"
          description="Where settlement payments are sent"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <form.AppField name="bankName">
                {(field) => (
                  <field.TextField
                    label="Bank name"
                    autoComplete="off"
                    maxLength={100}
                    placeholder="State Bank of India"
                  />
                )}
              </form.AppField>
            </div>
            <form.AppField name="ifscCode">
              {(field) => (
                <field.TextField
                  label="IFSC code"
                  format={upperCode(11)}
                  autoComplete="off"
                  maxLength={11}
                  placeholder="SBIN0001234"
                  className={CODE_INPUT}
                />
              )}
            </form.AppField>
            <form.AppField name="bankAccountNumber">
              {(field) => (
                <field.TextField
                  label="Bank account number"
                  format={digitsOnly(18)}
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={18}
                  placeholder="9 to 18 digits"
                  className={CODE_INPUT}
                />
              )}
            </form.AppField>
          </div>
        </FormSection>
      </FormBody>

      <SheetFooter className="mt-0 border-t sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          {canJoinSeason && season && (
            <form.AppField name="addToSeason">
              {(field) => (
                <field.SwitchField
                  label={`Also add to season ${season.name}`}
                  description="Puts them straight onto contracted farmers."
                />
              )}
            </form.AppField>
          )}
        </div>
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <SheetClose render={<Button variant="outline" type="button" />}>Cancel</SheetClose>
          <form.AppForm>
            <form.SubmitButton pendingLabel="Saving…">
              {farmer ? 'Save changes' : 'Add farmer'}
            </form.SubmitButton>
          </form.AppForm>
        </div>
      </SheetFooter>
    </form>
  )
}

function FamilyChoice({
  value,
  title,
  description,
}: {
  value: 'new' | 'existing'
  title: string
  description: string
}) {
  const id = `family-mode-${value}`
  return (
    <FieldLabel htmlFor={id} className="has-data-checked:border-primary">
      <Field orientation="horizontal">
        <RadioGroupItem value={value} id={id} />
        <FieldContent>
          <FieldTitle>{title}</FieldTitle>
          <FieldDescription className="text-xs">{description}</FieldDescription>
        </FieldContent>
      </Field>
    </FieldLabel>
  )
}
