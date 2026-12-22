import type { ReactNode } from 'react'
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type DataTableColumnHeaderProps = {
  children: ReactNode
  canSort: boolean
  sorted: false | 'asc' | 'desc'
  align?: 'start' | 'end'
  onToggleSort?: (event: unknown) => void
}

export function DataTableColumnHeader({
  children,
  canSort,
  sorted,
  align = 'start',
  onToggleSort,
}: DataTableColumnHeaderProps) {
  if (!canSort) return children

  const SortIcon = sorted === 'asc' ? ArrowUp : sorted === 'desc' ? ArrowDown : ChevronsUpDown

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={onToggleSort}
      className={cn(
        'h-7 gap-1 px-1.5 font-medium text-muted-foreground hover:text-foreground',
        align === 'end' ? '-mr-1.5 flex-row-reverse' : '-ml-1.5',
        sorted && 'text-foreground',
      )}
    >
      {children}
      <SortIcon className="size-3.5" aria-hidden />
      <span className="sr-only">
        {sorted === 'asc' ? 'sorted ascending' : sorted === 'desc' ? 'sorted descending' : 'sort'}
      </span>
    </Button>
  )
}
