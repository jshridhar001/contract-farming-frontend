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
import type { FieldIrrigation } from '../api/types'

type IrrigationDetailsSheetProps = {
  irrigation: FieldIrrigation | null
  canEdit: boolean
  onEdit: (irrigation: FieldIrrigation) => void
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

export function IrrigationDetailsSheet({
  irrigation,
  canEdit,
  onEdit,
  onClose,
}: IrrigationDetailsSheetProps) {
  return (
    <Sheet
      open={irrigation !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <SheetContent className="w-full gap-0 sm:max-w-md">
        {irrigation && (
          <IrrigationDetailsBody
            irrigation={irrigation}
            canEdit={canEdit}
            onEdit={() => onEdit(irrigation)}
          />
        )}
      </SheetContent>
    </Sheet>
  )
}

function IrrigationDetailsBody({
  irrigation,
  canEdit,
  onEdit,
}: {
  irrigation: FieldIrrigation
  canEdit: boolean
  onEdit: () => void
}) {
  return (
    <>
      <SheetHeader className="gap-2 border-b pr-12">
        <SheetTitle className="text-lg">
          Cycle {irrigation.cycleNumber} on {irrigation.field.name}
        </SheetTitle>
        <SheetDescription>
          {irrigation.field.farmer.name} · {irrigation.field.farmer.station.name}
        </SheetDescription>
      </SheetHeader>

      <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-4">
        <Section title="Irrigation">
          <dl className="flex flex-col gap-2 text-sm">
            <DetailRow label="Cycle">
              <span className="font-secondary tabular-nums">{irrigation.cycleNumber}</span>
            </DetailRow>
            <DetailRow label="Start">
              <span className="font-secondary tabular-nums">{formatDate(irrigation.startDate)}</span>
            </DetailRow>
            <DetailRow label="End">
              <span className="font-secondary tabular-nums">{formatDate(irrigation.endDate)}</span>
            </DetailRow>
            <DetailRow label="Remarks">{irrigation.remarks ?? empty}</DetailRow>
          </dl>
        </Section>

        {irrigation.mediaUrls.length > 0 && (
          <>
            <Separator />
            <Section title="Photos">
              <div className="grid grid-cols-3 gap-2">
                {irrigation.mediaUrls.map((url) => (
                  <img
                    key={url}
                    src={url}
                    alt=""
                    className="aspect-square rounded-lg object-cover"
                  />
                ))}
              </div>
            </Section>
          </>
        )}

        <Separator />

        <Section title="Field">
          <dl className="flex flex-col gap-2 text-sm">
            <DetailRow label="Field">{irrigation.field.name}</DetailRow>
            <DetailRow label="Field acres">
              <span className="font-secondary tabular-nums">
                {formatDecimal(irrigation.field.acres)}
              </span>
            </DetailRow>
            <DetailRow label="Officer">{irrigation.field.assignedOfficer.name}</DetailRow>
            <DetailRow label="Farmer">{irrigation.field.farmer.name}</DetailRow>
            <DetailRow label="Family">{irrigation.field.farmer.family.name}</DetailRow>
            <DetailRow label="Station">{irrigation.field.farmer.station.name}</DetailRow>
          </dl>
        </Section>

        <Separator />

        <Section title="Record">
          <dl className="flex flex-col gap-2 text-sm">
            <DetailRow label="Added by">{irrigation.createdBy.name}</DetailRow>
            <DetailRow label="Added on">
              <span className="font-secondary tabular-nums">{formatDate(irrigation.createdAt)}</span>
            </DetailRow>
            <DetailRow label="Last updated">
              <span className="font-secondary tabular-nums">{formatDate(irrigation.updatedAt)}</span>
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
