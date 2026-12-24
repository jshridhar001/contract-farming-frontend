import { useState } from 'react'
import type {
  ColumnFiltersState,
  ColumnOrderState,
  ColumnVisibilityState,
  GroupingState,
  RowData,
} from '@tanstack/react-table'
import { SlidersHorizontal } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { type ColumnPreferencesStore, readColumnPreferences } from '../column-preferences'
import type { FarmerTable } from '../use-farmer-table'
import { ColumnsTab } from './columns-tab'
import { FiltersTab } from './filters-tab'
import { GroupingTab } from './grouping-tab'

type ViewDraft = {
  columnFilters: ColumnFiltersState
  columnVisibility: ColumnVisibilityState
  columnOrder: ColumnOrderState
  grouping: GroupingState
}

const sameJson = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

function CountBadge({ count, suffix }: { count: number; suffix?: string }) {
  if (count === 0) return null
  return (
    <span className="rounded-full bg-primary/10 px-1.5 text-[10px] text-primary tabular-nums">
      {count}
      {suffix && ` ${suffix}`}
    </span>
  )
}

type ViewFiltersSheetProps<TData extends RowData> = {
  table: FarmerTable<TData>
  preferences: ColumnPreferencesStore
}

/**
 * Edits a copy of the table's filters, columns and grouping; nothing changes until
 * "Apply changes". The search box is separate and left alone.
 */
export function ViewFiltersSheet<TData extends RowData>({
  table,
  preferences,
}: ViewFiltersSheetProps<TData>) {
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState('filters')
  const [filtersKey, setFiltersKey] = useState(0)
  const [draft, setDraft] = useState<ViewDraft>({
    columnFilters: [],
    columnVisibility: {},
    columnOrder: [],
    grouping: [],
  })

  const filterCount = table.state.columnFilters.length
  const draftHiddenCount = Object.values(draft.columnVisibility).filter((visible) => !visible).length

  const defaults = readColumnPreferences(preferences)
  const isDefaultDraft =
    draft.columnFilters.length === 0 &&
    draft.grouping.length === 0 &&
    sameJson(draft.columnVisibility, defaults.columnVisibility) &&
    sameJson(draft.columnOrder, defaults.columnOrder)

  const update = (patch: Partial<ViewDraft>) => setDraft((current) => ({ ...current, ...patch }))

  const apply = (next: ViewDraft) => {
    table.setColumnFilters(next.columnFilters)
    // Columns left alone are not remembered, so a default saved later still reaches this table.
    if (!sameJson(next.columnVisibility, table.state.columnVisibility)) {
      table.setColumnVisibility(next.columnVisibility)
    }
    if (!sameJson(next.columnOrder, table.state.columnOrder)) {
      table.setColumnOrder(next.columnOrder)
    }
    table.setGrouping(next.grouping)
    table.setExpanded(next.grouping.length > 0 ? true : {})
    table.setPageIndex(0)
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) return
        const { state } = table
        setDraft({
          columnFilters: state.columnFilters,
          columnVisibility: state.columnVisibility,
          columnOrder: state.columnOrder,
          grouping: state.grouping,
        })
        setFiltersKey((key) => key + 1)
      }}
    >
      <SheetTrigger render={<Button variant="outline" />}>
        <SlidersHorizontal data-icon="inline-start" />
        View filters
        {filterCount > 0 && (
          <Badge variant="secondary" className="tabular-nums">
            {filterCount}
          </Badge>
        )}
      </SheetTrigger>
      <SheetContent
        side="right"
        className="gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md"
      >
        <SheetHeader className="border-b">
          <SheetTitle>View filters</SheetTitle>
          <SheetDescription>
            Filters, columns and grouping apply when you select "Apply changes".
          </SheetDescription>
        </SheetHeader>

        <Tabs
          value={tab}
          onValueChange={(value) => setTab(String(value))}
          className="flex min-h-0 flex-1 flex-col gap-0"
        >
          <div className="px-4 pt-4">
            <TabsList className="w-full">
              <TabsTrigger value="filters" className="gap-1.5">
                Filters
                <CountBadge count={draft.columnFilters.length} />
              </TabsTrigger>
              <TabsTrigger value="columns" className="gap-1.5">
                Columns
                <CountBadge count={draftHiddenCount} suffix="hidden" />
              </TabsTrigger>
              <TabsTrigger value="grouping" className="gap-1.5">
                Grouping
                <CountBadge count={draft.grouping.length} />
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            <TabsContent value="filters">
              <FiltersTab
                key={filtersKey}
                table={table}
                columnFilters={draft.columnFilters}
                onColumnFiltersChange={(next) => update({ columnFilters: next })}
              />
            </TabsContent>
            <TabsContent value="columns">
              <ColumnsTab
                table={table}
                preferences={preferences}
                columnVisibility={draft.columnVisibility}
                columnOrder={draft.columnOrder}
                onColumnVisibilityChange={(next) => update({ columnVisibility: next })}
                onColumnOrderChange={(next) => update({ columnOrder: next })}
              />
            </TabsContent>
            <TabsContent value="grouping">
              <GroupingTab
                table={table}
                grouping={draft.grouping}
                onGroupingChange={(next) => update({ grouping: next })}
              />
            </TabsContent>
          </div>
        </Tabs>

        <SheetFooter className="flex-row justify-between border-t">
          <Button
            variant="ghost"
            disabled={isDefaultDraft}
            onClick={() => {
              const next = { columnFilters: [], grouping: [], ...readColumnPreferences(preferences) }
              setDraft(next)
              setFiltersKey((key) => key + 1)
              apply(next)
            }}
          >
            Reset
          </Button>
          <Button
            onClick={() => {
              apply(draft)
              setOpen(false)
            }}
          >
            Apply changes
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
