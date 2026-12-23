import { Fragment, useState } from 'react'
import { ChevronDown, Inbox } from 'lucide-react'
import { DataTableColumnHeader } from '@/components/shared/data-table/data-table-column-header'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'
import type { SummaryGroup, SummarySort, SummaryTotals } from '../lib/summary'
import type { SummaryColumn } from '../lib/summary-columns'

const NUMBER_CELL = 'px-4 text-right font-secondary tabular-nums'

function TotalsCells({
  columns,
  totals,
  name,
  onOpen,
}: {
  columns: ReadonlyArray<SummaryColumn>
  totals: SummaryTotals
  name: string
  onOpen: () => void
}) {
  return columns.map(({ key, format }) => (
    <TableCell key={key} className={cn(NUMBER_CELL, key === 'acres' && 'font-semibold')}>
      {key === 'contracts' && totals.contracts > 0 ? (
        <button
          type="button"
          className="underline decoration-muted-foreground/50 underline-offset-4 hover:decoration-foreground"
          aria-label={`View ${totals.contracts} contracts for ${name}`}
          onClick={onOpen}
        >
          {format(totals.contracts)}
        </button>
      ) : (
        format(totals[key])
      )}
    </TableCell>
  ))
}

type SummaryTableProps = {
  columns: ReadonlyArray<SummaryColumn>
  groupLabel: string
  groups: SummaryGroup[]
  totals: SummaryTotals
  sort: SummarySort
  onSortChange: (sort: SummarySort) => void
  onOpenContracts: (title: string, contracts: SummaryGroup['contracts']) => void
  allContracts: SummaryGroup['contracts']
  emptyMessage: string
}

export function SummaryTable({
  columns,
  groupLabel,
  groups,
  totals,
  sort,
  onSortChange,
  onOpenContracts,
  allContracts,
  emptyMessage,
}: SummaryTableProps) {
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set())

  const toggle = (id: string) => {
    const next = new Set(collapsed)
    if (!next.delete(id)) next.add(id)
    setCollapsed(next)
  }

  const header = (key: SummarySort['key'], label: string, align: 'start' | 'end') => (
    <TableHead
      key={key}
      aria-sort={
        sort.key !== key ? undefined : sort.direction === 'asc' ? 'ascending' : 'descending'
      }
      className={cn('px-4', align === 'end' && 'text-right')}
    >
      <DataTableColumnHeader
        canSort
        align={align}
        sorted={sort.key === key && sort.direction}
        onToggleSort={() => {
          // Names read best A to Z first, numbers largest first.
          const first = key === 'label' ? 'asc' : 'desc'
          const flipped = sort.direction === 'asc' ? 'desc' : 'asc'
          onSortChange({ key, direction: sort.key === key ? flipped : first })
        }}
      >
        {label}
      </DataTableColumnHeader>
    </TableHead>
  )

  return (
    <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50 hover:bg-muted/50">
            {header('label', groupLabel, 'start')}
            {columns.map(({ key, label }) => header(key, label, 'end'))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {groups.length === 0 && (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={columns.length + 1} className="h-32">
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <Inbox className="size-6" aria-hidden />
                  {emptyMessage}
                </div>
              </TableCell>
            </TableRow>
          )}
          {groups.map((group) => {
            const hasChildren = group.children.length > 0
            const isOpen = hasChildren && !collapsed.has(group.id)
            return (
              <Fragment key={group.id}>
                <TableRow className={cn(hasChildren && 'bg-muted/30')}>
                  <TableCell className="px-4">
                    <div className="flex items-center gap-2">
                      {hasChildren && (
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          aria-expanded={isOpen}
                          aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${group.label}`}
                          onClick={() => toggle(group.id)}
                        >
                          <ChevronDown
                            className={cn('transition-transform', !isOpen && '-rotate-90')}
                          />
                        </Button>
                      )}
                      <div className="flex flex-col">
                        <span className="font-medium">{group.label}</span>
                        {group.hint && (
                          <span className="text-xs text-muted-foreground">{group.hint}</span>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TotalsCells
                    columns={columns}
                    totals={group.totals}
                    name={group.label}
                    onOpen={() => onOpenContracts(group.label, group.contracts)}
                  />
                </TableRow>
                {isOpen &&
                  group.children.map((child) => {
                    const name = `${group.label} · ${child.label}`
                    return (
                      <TableRow key={child.id}>
                        <TableCell className="pr-4 pl-12">
                          <div className="flex flex-col">
                            <span>{child.label}</span>
                            {child.hint && (
                              <span className="text-xs text-muted-foreground">{child.hint}</span>
                            )}
                          </div>
                        </TableCell>
                        <TotalsCells
                          columns={columns}
                          totals={child.totals}
                          name={name}
                          onOpen={() => onOpenContracts(name, child.contracts)}
                        />
                      </TableRow>
                    )
                  })}
              </Fragment>
            )
          })}
        </TableBody>
        {groups.length > 0 && (
          <TableFooter>
            <TableRow>
              <TableCell className="px-4 font-semibold">Total</TableCell>
              <TotalsCells
                columns={columns}
                totals={totals}
                name="the total"
                onOpen={() => onOpenContracts('All contracts shown', allContracts)}
              />
            </TableRow>
          </TableFooter>
        )}
      </Table>
    </div>
  )
}
