import { useState } from 'react'
import { FileSpreadsheet } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { openExcelReportPreview, type ExcelReportSnapshot } from '@/lib/excel-report'
import { preloadExcelJS } from '@/lib/load-exceljs'
import { cn } from '@/lib/utils'

type ExportReportButtonProps = {
  disabled?: boolean
  className?: string
  snapshot: () => ExcelReportSnapshot
}

export function ExportReportButton({ disabled, className, snapshot }: ExportReportButtonProps) {
  const [busy, setBusy] = useState(false)

  return (
    <Button
      variant="outline"
      className={cn('w-fit', className)}
      disabled={disabled || busy}
      onMouseEnter={() => {
        void preloadExcelJS()
      }}
      onClick={() => {
        setBusy(true)
        void openExcelReportPreview(snapshot)
          .catch((error: unknown) => {
            const message =
              error instanceof Error ? error.message : 'Could not open the Excel report.'
            toast.error(message)
          })
          .finally(() => setBusy(false))
      }}
    >
      <FileSpreadsheet data-icon="inline-start" />
      Export report
    </Button>
  )
}
