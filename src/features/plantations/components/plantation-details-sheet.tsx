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
import type { FieldPlantation } from '../api/types'

type PlantationDetailsSheetProps = {
  plantation: FieldPlantation | null
  canEdit: boolean
  onEdit: (plantation: FieldPlantation) => void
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

export function PlantationDetailsSheet({
  plantation,
  canEdit,
  onEdit,
  onClose,
}: PlantationDetailsSheetProps) {
  return (
    <Sheet
      open={plantation !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <SheetContent className="w-full gap-0 sm:max-w-md">
        {plantation && (
          <PlantationDetailsBody
            plantation={plantation}
            canEdit={canEdit}
            onEdit={() => onEdit(plantation)}
          />
        )}
      </SheetContent>
    </Sheet>
  )
}

function PlantationDetailsBody({
  plantation,
  canEdit,
  onEdit,
}: {
  plantation: FieldPlantation
  canEdit: boolean
  onEdit: () => void
}) {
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
        <Section title="Planting">
          <dl className="flex flex-col gap-2 text-sm">
            <DetailRow label="Variety">{plantation.variety.name}</DetailRow>
            <DetailRow label="Seed size">{plantation.seedSize.name}</DetailRow>
            <DetailRow label="Bags">
              <span className="font-secondary tabular-nums">{plantation.bags}</span>
            </DetailRow>
            <DetailRow label="Acres planted">
              <span className="font-secondary tabular-nums">
                {formatDecimal(plantation.acresPlanted)}
              </span>
            </DetailRow>
            <DetailRow label="Start">
              <span className="font-secondary tabular-nums">{formatDate(plantation.startDate)}</span>
            </DetailRow>
            <DetailRow label="End">
              {plantation.endDate ? (
                <span className="font-secondary tabular-nums">{formatDate(plantation.endDate)}</span>
              ) : (
                empty
              )}
            </DetailRow>
            <DetailRow label="Remarks">{plantation.remarks ?? empty}</DetailRow>
          </dl>
        </Section>

        {plantation.mediaUrls.length > 0 && (
          <>
            <Separator />
            <Section title="Photos">
              <div className="grid grid-cols-3 gap-2">
                {plantation.mediaUrls.map((url) => (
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
            <DetailRow label="Added by">{plantation.createdBy.name}</DetailRow>
            <DetailRow label="Added on">
              <span className="font-secondary tabular-nums">{formatDate(plantation.createdAt)}</span>
            </DetailRow>
            <DetailRow label="Last updated">
              <span className="font-secondary tabular-nums">{formatDate(plantation.updatedAt)}</span>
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
