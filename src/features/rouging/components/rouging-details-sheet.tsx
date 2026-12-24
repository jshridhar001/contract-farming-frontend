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
import type { FieldRouging } from '../api/types'

type RougingDetailsSheetProps = {
  rouging: FieldRouging | null
  canEdit: boolean
  onEdit: (rouging: FieldRouging) => void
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

function countValue(value: number | null) {
  return value === null ? empty : <span className="font-secondary tabular-nums">{formatDecimal(value)}</span>
}

export function RougingDetailsSheet({
  rouging,
  canEdit,
  onEdit,
  onClose,
}: RougingDetailsSheetProps) {
  return (
    <Sheet
      open={rouging !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <SheetContent className="w-full gap-0 sm:max-w-md">
        {rouging && (
          <RougingDetailsBody
            rouging={rouging}
            canEdit={canEdit}
            onEdit={() => onEdit(rouging)}
          />
        )}
      </SheetContent>
    </Sheet>
  )
}

function RougingDetailsBody({
  rouging,
  canEdit,
  onEdit,
}: {
  rouging: FieldRouging
  canEdit: boolean
  onEdit: () => void
}) {
  const { plantation } = rouging
  return (
    <>
      <SheetHeader className="gap-2 border-b pr-12">
        <SheetTitle className="text-lg">
          {plantation.variety.name} on {plantation.field.name}
        </SheetTitle>
        <SheetDescription>
          {plantation.field.farmer.name} · {plantation.field.farmer.station.name}
        </SheetDescription>
      </SheetHeader>

      <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-4">
        <Section title="Rouging">
          <dl className="flex flex-col gap-2 text-sm">
            <DetailRow label="Start">
              <span className="font-secondary tabular-nums">{formatDate(rouging.startDate)}</span>
            </DetailRow>
            <DetailRow label="End">
              <span className="font-secondary tabular-nums">{formatDate(rouging.endDate)}</span>
            </DetailRow>
            <DetailRow label="Virus infected removed">
              {countValue(rouging.virusInfectedPlantsRemoved)}
            </DetailRow>
            <DetailRow label="Off-variety removed">
              {countValue(rouging.offVarietyPlantsRemoved)}
            </DetailRow>
            <DetailRow label="Remarks">{rouging.remarks ?? empty}</DetailRow>
          </dl>
        </Section>

        {rouging.mediaUrls.length > 0 && (
          <>
            <Separator />
            <Section title="Photos">
              <div className="grid grid-cols-3 gap-2">
                {rouging.mediaUrls.map((url) => (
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

        <Section title="Plantation">
          <dl className="flex flex-col gap-2 text-sm">
            <DetailRow label="Variety">{plantation.variety.name}</DetailRow>
            <DetailRow label="Seed size">{plantation.seedSize.name}</DetailRow>
            <DetailRow label="Field">{plantation.field.name}</DetailRow>
            <DetailRow label="Field acres">
              <span className="font-secondary tabular-nums">
                {formatDecimal(plantation.field.acres)}
              </span>
            </DetailRow>
            <DetailRow label="Officer">{plantation.field.assignedOfficer.name}</DetailRow>
            <DetailRow label="Farmer">{plantation.field.farmer.name}</DetailRow>
            <DetailRow label="Family">{plantation.field.farmer.family.name}</DetailRow>
            <DetailRow label="Station">{plantation.field.farmer.station.name}</DetailRow>
          </dl>
        </Section>

        <Separator />

        <Section title="Record">
          <dl className="flex flex-col gap-2 text-sm">
            <DetailRow label="Added by">{rouging.createdBy.name}</DetailRow>
            <DetailRow label="Added on">
              <span className="font-secondary tabular-nums">{formatDate(rouging.createdAt)}</span>
            </DetailRow>
            <DetailRow label="Last updated">
              <span className="font-secondary tabular-nums">{formatDate(rouging.updatedAt)}</span>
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
