import type { ReactNode } from 'react'
import { Pencil } from 'lucide-react'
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
import { formatDate, formatDecimal } from '@/lib/format'
import type { FarmerField } from '../api/types'

type FieldDetailsSheetProps = {
  field: FarmerField | null
  canEdit: boolean
  onEdit: (field: FarmerField) => void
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

const empty = <span className="text-muted-foreground">—</span>

export function FieldDetailsSheet({ field, canEdit, onEdit, onClose }: FieldDetailsSheetProps) {
  return (
    <Sheet
      open={field !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <SheetContent className="w-full gap-0 sm:max-w-md">
        {field && (
          <FieldDetailsBody
            field={field}
            canEdit={canEdit}
            onEdit={() => onEdit(field)}
          />
        )}
      </SheetContent>
    </Sheet>
  )
}

function FieldDetailsBody({
  field,
  canEdit,
  onEdit,
}: {
  field: FarmerField
  canEdit: boolean
  onEdit: () => void
}) {
  return (
    <>
      <SheetHeader className="gap-2 border-b pr-12">
        <SheetTitle className="text-lg">{field.name}</SheetTitle>
        <SheetDescription>
          {field.farmer.name} · {field.farmer.station.name}
        </SheetDescription>
      </SheetHeader>

      <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-4">
        <Section title="Land">
          <dl className="flex flex-col gap-2 text-sm">
            <DetailRow label="Acres">
              <span className="font-secondary tabular-nums">{formatDecimal(field.acres)}</span>
            </DetailRow>
            <DetailRow label="Geo location">{field.geoLocation ?? empty}</DetailRow>
            <DetailRow label="Assigned officer">{field.assignedOfficer.name}</DetailRow>
          </dl>
        </Section>

        <Separator />

        <Section title="Farmer">
          <dl className="flex flex-col gap-2 text-sm">
            <DetailRow label="Farmer">{field.farmer.name}</DetailRow>
            <DetailRow label="Account">
              <span className="font-secondary tabular-nums">{field.farmer.accountNumber}</span>
            </DetailRow>
            <DetailRow label="Family">{field.farmer.family.name}</DetailRow>
            <DetailRow label="Village">{field.farmer.village.name}</DetailRow>
            <DetailRow label="Station">{field.farmer.station.name}</DetailRow>
          </dl>
        </Section>

        <Separator />

        <Section title="Record">
          <dl className="flex flex-col gap-2 text-sm">
            <DetailRow label="Added by">{field.createdBy.name}</DetailRow>
            <DetailRow label="Added on">
              <span className="font-secondary tabular-nums">{formatDate(field.createdAt)}</span>
            </DetailRow>
            <DetailRow label="Last updated">
              <span className="font-secondary tabular-nums">{formatDate(field.updatedAt)}</span>
            </DetailRow>
          </dl>
        </Section>
      </div>

      <SheetFooter className="border-t">
        <Button variant="outline" disabled={!canEdit} onClick={onEdit}>
          <Pencil data-icon="inline-start" aria-hidden />
          Edit
        </Button>
      </SheetFooter>
    </>
  )
}
