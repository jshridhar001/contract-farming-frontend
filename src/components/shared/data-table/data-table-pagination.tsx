import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { PAGE_SIZE_OPTIONS } from './page-size'

type DataTablePaginationProps = {
  pageIndex: number
  pageSize: number
  pageCount: number
  rowCount: number
  canPrevious: boolean
  canNext: boolean
  onPrevious: () => void
  onNext: () => void
  /** Omit to hide the rows-per-page selector. */
  onPageSizeChange?: (pageSize: number) => void
  pageSizeOptions?: ReadonlyArray<number>
}

export function DataTablePagination({
  pageIndex,
  pageSize,
  pageCount,
  rowCount,
  canPrevious,
  canNext,
  onPrevious,
  onNext,
  onPageSizeChange,
  pageSizeOptions = PAGE_SIZE_OPTIONS,
}: DataTablePaginationProps) {
  const first = rowCount === 0 ? 0 : pageIndex * pageSize + 1
  const last = Math.min((pageIndex + 1) * pageSize, rowCount)
  const sizeItems = pageSizeOptions.map((size) => ({ value: String(size), label: String(size) }))

  return (
    <div className="flex items-center justify-between gap-4 border-t px-4 py-3 text-sm text-muted-foreground">
      <div className="flex items-center gap-4">
        <span className="font-secondary tabular-nums">
          {first}–{last} of {rowCount}
        </span>
        {onPageSizeChange && (
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline">Rows per page</span>
            <Select
              items={sizeItems}
              value={String(pageSize)}
              onValueChange={(value) => {
                const size = Number(value)
                if (Number.isInteger(size) && size > 0) onPageSizeChange(size)
              }}
            >
              <SelectTrigger size="sm" aria-label="Rows per page" className="font-secondary tabular-nums">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {sizeItems.map((item) => (
                  <SelectItem key={item.value} value={item.value} className="font-secondary tabular-nums">
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>
      <div className="flex items-center gap-2">
        <span className="hidden font-secondary tabular-nums sm:inline">
          Page {pageIndex + 1} of {Math.max(pageCount, 1)}
        </span>
        <Button
          variant="outline"
          size="icon-sm"
          onClick={onPrevious}
          disabled={!canPrevious}
          aria-label="Previous page"
        >
          <ChevronLeft />
        </Button>
        <Button
          variant="outline"
          size="icon-sm"
          onClick={onNext}
          disabled={!canNext}
          aria-label="Next page"
        >
          <ChevronRight />
        </Button>
      </div>
    </div>
  )
}
