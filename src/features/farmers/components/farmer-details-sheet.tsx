import type { ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { CircleAlert, History, Pencil, ShieldAlert, Trash2 } from 'lucide-react'
import { StatusBadge } from '@/components/shared/status-badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import { farmerDetailsQueryOptions } from '../api/farmers.queries'
import type { FarmerDetails } from '../api/types'
import type { FarmerActions } from './farmer-actions'

type FarmerDetailsSheetProps = {
  farmerId: string | null
  actions: FarmerActions
  onClose: () => void
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="font-heading text-sm font-medium">{title}</h3>
      {children}
    </section>
  )
}

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right">{children}</dd>
    </div>
  )
}

/** Only the last four digits of an Aadhaar number are shown. */
function maskAadhaar(value: string) {
  return `XXXX XXXX ${value.slice(-4)}`
}

const empty = <span className="text-muted-foreground">—</span>

export function FarmerDetailsSheet({ farmerId, actions, onClose }: FarmerDetailsSheetProps) {
  return (
    <Sheet
      open={farmerId !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <SheetContent className="w-full gap-0 sm:max-w-md">
        {farmerId && <FarmerDetailsContent farmerId={farmerId} actions={actions} />}
      </SheetContent>
    </Sheet>
  )
}

function FarmerDetailsContent({ farmerId, actions }: { farmerId: string; actions: FarmerActions }) {
  const { data: farmer, isPending, isError, error } = useQuery(farmerDetailsQueryOptions(farmerId))

  if (!farmer) {
    return (
      <>
        <SheetHeader className="border-b pr-12">
          <SheetTitle>Farmer</SheetTitle>
          <SheetDescription className="sr-only">Farmer details</SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-4 p-4">
          {isError ? (
            <Alert variant="destructive">
              <CircleAlert />
              <AlertTitle>Could not load the farmer</AlertTitle>
              <AlertDescription>{error.message}</AlertDescription>
            </Alert>
          ) : (
            isPending && (
              <>
                <Skeleton className="h-24 w-full rounded-xl" />
                <Skeleton className="h-40 w-full rounded-xl" />
              </>
            )
          )}
        </div>
      </>
    )
  }

  return <FarmerDetailsBody farmer={farmer} actions={actions} />
}

function FarmerDetailsBody({ farmer, actions }: { farmer: FarmerDetails; actions: FarmerActions }) {
  const ref = { id: farmer.id, name: farmer.name, status: farmer.status }

  return (
    <>
      <SheetHeader className="gap-2 border-b pr-12">
        <SheetTitle className="text-lg">{farmer.name}</SheetTitle>
        <SheetDescription className="font-secondary tabular-nums">
          Account {farmer.accountNumber}
        </SheetDescription>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={farmer.status} />
          <Badge variant="outline">
            {farmer.accountType === 'FAMILY_PRIMARY' ? 'Primary account' : 'Family member'}
          </Badge>
        </div>
      </SheetHeader>

      <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-4">
        <Section title="Contact and identity">
          <dl className="flex flex-col gap-2 text-sm">
            <DetailRow label="Mobile">
              <span className="font-secondary tabular-nums">{farmer.mobileNumber}</span>
            </DetailRow>
            <DetailRow label="Aadhaar">
              {farmer.aadharNumber ? (
                <span className="font-secondary tabular-nums">
                  {maskAadhaar(farmer.aadharNumber)}
                </span>
              ) : (
                empty
              )}
            </DetailRow>
            <DetailRow label="PAN">
              {farmer.panNumber ? (
                <span className="font-secondary">{farmer.panNumber}</span>
              ) : (
                empty
              )}
            </DetailRow>
            <DetailRow label="Village">{farmer.village.name}</DetailRow>
            <DetailRow label="Station">{farmer.station.name}</DetailRow>
          </dl>
        </Section>

        <Separator />

        <Section title="Bank">
          <dl className="flex flex-col gap-2 text-sm">
            <DetailRow label="Bank">{farmer.bankName}</DetailRow>
            <DetailRow label="Account number">
              <span className="font-secondary tabular-nums">{farmer.bankAccountNumber}</span>
            </DetailRow>
            <DetailRow label="IFSC">
              <span className="font-secondary">{farmer.ifscCode}</span>
            </DetailRow>
          </dl>
        </Section>

        <Separator />

        <Section title={`Family · ${farmer.family.name}`}>
          <ul className="flex flex-col gap-2 text-sm">
            {farmer.family.members.map((member) => (
              <li
                key={member.id}
                className={cn(
                  'flex items-center justify-between gap-3 rounded-lg px-3 py-2 ring-1 ring-foreground/10',
                  member.id === farmer.id && 'bg-muted/50',
                )}
              >
                <div className="flex min-w-0 flex-col">
                  {member.id === farmer.id ? (
                    <span className="truncate font-medium">{member.name}</span>
                  ) : (
                    <button
                      type="button"
                      className="truncate text-left font-medium underline-offset-4 hover:underline"
                      onClick={() => actions.onView(member.id)}
                    >
                      {member.name}
                    </button>
                  )}
                  <span className="font-secondary text-xs text-muted-foreground tabular-nums">
                    {member.accountNumber}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {member.accountType === 'FAMILY_PRIMARY' && (
                    <Badge variant="outline">Primary</Badge>
                  )}
                  {member.status !== 'ACTIVE' && <StatusBadge status={member.status} />}
                </div>
              </li>
            ))}
          </ul>
        </Section>

        <Separator />

        <Section title="Seasons">
          {farmer.seasons.length === 0 ? (
            <p className="text-sm text-muted-foreground">Not added to any season yet.</p>
          ) : (
            <ul className="flex flex-col gap-2 text-sm">
              {farmer.seasons.map((entry) => (
                <li key={entry.id} className="flex items-start justify-between gap-4">
                  <div className="flex min-w-0 flex-col">
                    <span className="font-medium">Season {entry.farmingSeason.name}</span>
                    {entry.remarks && (
                      <span className="text-xs text-muted-foreground">{entry.remarks}</span>
                    )}
                  </div>
                  <StatusBadge
                    status={entry.status}
                    label={entry.status === 'SELECTED' ? 'Contracted' : 'Withdrawn'}
                  />
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Separator />

        <Section title="Record">
          <dl className="flex flex-col gap-2 text-sm">
            <DetailRow label="Added by">{farmer.createdBy?.name ?? empty}</DetailRow>
            <DetailRow label="Added on">
              <span className="font-secondary tabular-nums">{formatDate(farmer.createdAt)}</span>
            </DetailRow>
            <DetailRow label="Last updated">
              <span className="font-secondary tabular-nums">{formatDate(farmer.updatedAt)}</span>
            </DetailRow>
          </dl>
        </Section>
      </div>

      <SheetFooter className="border-t">
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" onClick={() => actions.onEdit(farmer.id)}>
            <Pencil data-icon="inline-start" aria-hidden />
            Edit
          </Button>
          <Button variant="outline" onClick={() => actions.onChangeStatus(ref)}>
            <ShieldAlert data-icon="inline-start" aria-hidden />
            Change status
          </Button>
        </div>
        <Button variant="outline" className="w-full" onClick={() => actions.onHistory(farmer)}>
          <History data-icon="inline-start" aria-hidden />
          History
        </Button>
        <Button variant="destructive" className="w-full" onClick={() => actions.onDelete(ref)}>
          <Trash2 data-icon="inline-start" aria-hidden />
          Delete
        </Button>
      </SheetFooter>
    </>
  )
}
