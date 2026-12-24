import type ExcelJS from 'exceljs'
import {
  COMPANY_SHORT_NAME,
  EXPORT_THEME,
  sanitizeExportFileName,
  thinBorders,
} from '@/lib/export-report-theme'
import { loadExcelJS } from '@/lib/load-exceljs'

const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

export type ExcelRowKind = 'group' | 'subgroup' | 'detail' | 'totals'

export type ExcelCellValue = string | number | null

export type ExcelReportRow = {
  kind: ExcelRowKind
  values: ExcelCellValue[]
}

export type ExcelReportSnapshot = {
  title: string
  subtitle: string
  season: string
  fileName: string
  headers: string[]
  rows: ExcelReportRow[]
  filterLines: string[]
  metaLines: string[]
}

export type ExcelPackage = {
  buffer: ArrayBuffer
  fileName: string
  snapshot: ExcelReportSnapshot
  generatedAtLabel: string
}

const generatedAtFormat = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

const numberFormat = (value: number) =>
  Number.isInteger(value) ? EXPORT_THEME.numFmt.integer : EXPORT_THEME.numFmt.decimal

function columnLetter(index: number) {
  let n = index + 1
  let letter = ''
  while (n > 0) {
    const rem = (n - 1) % 26
    letter = String.fromCharCode(65 + rem) + letter
    n = Math.floor((n - 1) / 26)
  }
  return letter
}

function safeText(value: string) {
  return /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
}

function cellValue(value: ExcelCellValue): string | number | null {
  if (value === null || value === '') return null
  return typeof value === 'string' ? safeText(value) : value
}

function numericColumns(snapshot: ExcelReportSnapshot) {
  return snapshot.headers.map((_, index) =>
    snapshot.rows.some((row) => typeof row.values[index] === 'number'),
  )
}

function columnWidth(header: string, values: ExcelCellValue[]) {
  const longest = values.reduce<number>((width, value) => {
    const text = value === null ? '' : String(value)
    return Math.max(width, text.length)
  }, header.length)
  return Math.min(36, Math.max(12, longest + 2))
}

function fillOf(kind: ExcelRowKind) {
  if (kind === 'group') return EXPORT_THEME.surface.group
  if (kind === 'subgroup') return EXPORT_THEME.surface.subgroup
  if (kind === 'totals') return EXPORT_THEME.surface.totals
  return EXPORT_THEME.surface.white
}

function paintMerged(
  row: ExcelJS.Row,
  columnCount: number,
  fillArgb: string,
) {
  for (let col = 1; col <= columnCount; col += 1) {
    row.getCell(col).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: fillArgb },
    }
  }
}

function styleMergedHeader(
  cell: ExcelJS.Cell,
  opts: {
    fillArgb: string
    fontSize: number
    bold?: boolean
    colorArgb?: string
    wrapText?: boolean
  },
) {
  cell.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: opts.fillArgb },
  }
  cell.font = {
    name: EXPORT_THEME.fonts.family,
    size: opts.fontSize,
    bold: opts.bold ?? true,
    color: { argb: opts.colorArgb ?? EXPORT_THEME.text.primary },
  }
  cell.alignment = {
    vertical: 'middle',
    horizontal: 'left',
    wrapText: opts.wrapText ?? false,
  }
}

export async function buildExcelPackage(snapshot: ExcelReportSnapshot): Promise<ExcelPackage> {
  if (snapshot.rows.every((row) => row.kind === 'totals') || snapshot.headers.length === 0) {
    throw new Error('No rows to export. Adjust the filters and try again.')
  }

  const now = new Date()
  const generatedAtLabel = `Generated ${generatedAtFormat.format(now)}`
  const fileName = sanitizeExportFileName(snapshot.fileName)
  const ExcelJS = await loadExcelJS()
  const workbook = new ExcelJS.Workbook()
  workbook.creator = COMPANY_SHORT_NAME
  workbook.created = now
  workbook.modified = now

  const columnCount = Math.max(snapshot.headers.length, 1)
  const lastCol = columnLetter(columnCount - 1)
  const numeric = numericColumns(snapshot)
  const worksheet = workbook.addWorksheet(snapshot.title.slice(0, 31), {
    views: [{ showGridLines: false, state: 'frozen', ySplit: 7 }],
  })

  worksheet.pageSetup = {
    orientation: 'landscape',
    fitToPage: true,
    fitToWidth: 1,
    fitToHeight: 0,
    paperSize: 9,
    margins: { left: 0.4, right: 0.4, top: 0.5, bottom: 0.5, header: 0.2, footer: 0.2 },
  }

  worksheet.columns = snapshot.headers.map((header, index) => ({
    key: header,
    width: columnWidth(
      header,
      snapshot.rows.map((row) => row.values[index] ?? null),
    ),
  }))

  const mergeHeader = (rowNumber: number) => {
    if (columnCount > 1) worksheet.mergeCells(`A${rowNumber}:${lastCol}${rowNumber}`)
  }

  const brandRow = worksheet.addRow([COMPANY_SHORT_NAME])
  mergeHeader(brandRow.number)
  brandRow.height = 26
  styleMergedHeader(brandRow.getCell(1), {
    fillArgb: EXPORT_THEME.brand.primary,
    fontSize: EXPORT_THEME.fonts.brandSize,
    colorArgb: EXPORT_THEME.text.onPrimary,
  })
  paintMerged(brandRow, columnCount, EXPORT_THEME.brand.primary)

  const titleRow = worksheet.addRow([snapshot.title])
  mergeHeader(titleRow.number)
  titleRow.height = 22
  styleMergedHeader(titleRow.getCell(1), {
    fillArgb: EXPORT_THEME.brand.primaryDark,
    fontSize: EXPORT_THEME.fonts.titleSize,
    colorArgb: EXPORT_THEME.text.onPrimary,
  })
  paintMerged(titleRow, columnCount, EXPORT_THEME.brand.primaryDark)

  const metaText = [snapshot.season, generatedAtLabel, ...snapshot.metaLines].join('  ·  ')
  const metaRow = worksheet.addRow([metaText])
  mergeHeader(metaRow.number)
  metaRow.height = 18
  styleMergedHeader(metaRow.getCell(1), {
    fillArgb: EXPORT_THEME.brand.primarySoft,
    fontSize: EXPORT_THEME.fonts.metaSize,
    bold: false,
    colorArgb: EXPORT_THEME.text.secondary,
  })
  paintMerged(metaRow, columnCount, EXPORT_THEME.brand.primarySoft)

  const filterText =
    snapshot.filterLines.length > 0 ? snapshot.filterLines.join('\n') : 'Filters: none applied'
  const filterRow = worksheet.addRow([filterText])
  mergeHeader(filterRow.number)
  filterRow.height = Math.min(18 + Math.max(snapshot.filterLines.length, 1) * 12, 72)
  styleMergedHeader(filterRow.getCell(1), {
    fillArgb: EXPORT_THEME.surface.filter,
    fontSize: EXPORT_THEME.fonts.metaSize,
    bold: false,
    colorArgb: EXPORT_THEME.text.primary,
    wrapText: true,
  })
  paintMerged(filterRow, columnCount, EXPORT_THEME.surface.filter)

  const noteRow = worksheet.addRow([snapshot.subtitle])
  mergeHeader(noteRow.number)
  noteRow.height = 16
  styleMergedHeader(noteRow.getCell(1), {
    fillArgb: EXPORT_THEME.brand.primaryMuted,
    fontSize: 9,
    bold: false,
    colorArgb: EXPORT_THEME.text.muted,
  })
  paintMerged(noteRow, columnCount, EXPORT_THEME.brand.primaryMuted)

  const spacer = worksheet.addRow([])
  spacer.height = 8

  const headerRow = worksheet.addRow(snapshot.headers)
  headerRow.height = 22
  for (let col = 1; col <= columnCount; col += 1) {
    const cell = headerRow.getCell(col)
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: EXPORT_THEME.brand.primary },
    }
    cell.font = {
      name: EXPORT_THEME.fonts.family,
      size: EXPORT_THEME.fonts.headerSize,
      bold: true,
      color: { argb: EXPORT_THEME.text.onPrimary },
    }
    cell.alignment = {
      horizontal: numeric[col - 1] ? 'right' : 'left',
      vertical: 'middle',
      wrapText: true,
    }
    cell.border = thinBorders(EXPORT_THEME.brand.primaryDark)
  }

  for (const row of snapshot.rows) {
    const excelRow = worksheet.addRow(row.values.map(cellValue))
    excelRow.height = row.kind === 'detail' ? 18 : 20
    const fillArgb = fillOf(row.kind)
    const bold = row.kind !== 'detail'
    row.values.forEach((value, index) => {
      const cell = excelRow.getCell(index + 1)
      const isNumber = typeof value === 'number'
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fillArgb } }
      cell.border = thinBorders(
        row.kind === 'totals' ? EXPORT_THEME.surface.borderStrong : EXPORT_THEME.surface.border,
      )
      cell.font = {
        name: EXPORT_THEME.fonts.family,
        size: EXPORT_THEME.fonts.bodySize,
        bold,
        color: { argb: EXPORT_THEME.text.primary },
      }
      cell.alignment = {
        vertical: 'middle',
        horizontal: numeric[index] ? 'right' : 'left',
      }
      if (isNumber) cell.numFmt = numberFormat(value)
    })
  }

  return {
    buffer: (await workbook.xlsx.writeBuffer()) as ArrayBuffer,
    fileName,
    snapshot,
    generatedAtLabel,
  }
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function bufferToBase64(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  const chunkSize = 0x8000
  for (let index = 0; index < bytes.length; index += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize))
  }
  return btoa(binary)
}

function formatPreviewCell(value: ExcelCellValue) {
  if (typeof value === 'number') {
    return value.toLocaleString('en-IN', { maximumFractionDigits: 2 })
  }
  if (value === null || value === '') return ''
  return escapeHtml(value)
}

function loadingDocument(message: string) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Preparing the report</title>
  <style>
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f4f7f5; color: #44403c; font-family: "Segoe UI", sans-serif; }
  </style>
</head>
<body>${escapeHtml(message)}</body>
</html>`
}

function renderPreviewDocument(pkg: ExcelPackage) {
  const { snapshot } = pkg
  const numeric = numericColumns(snapshot)
  const downloadHref = `data:${XLSX_MIME};base64,${bufferToBase64(pkg.buffer)}`
  const filters =
    snapshot.filterLines.length > 0
      ? snapshot.filterLines.map((line) => `<li>${escapeHtml(line)}</li>`).join('')
      : '<li>No filters applied</li>'
  const meta = [snapshot.season, pkg.generatedAtLabel, ...snapshot.metaLines]
    .map((line) => `<span>${escapeHtml(line)}</span>`)
    .join('')
  const head = snapshot.headers
    .map((header, index) => `<th${numeric[index] ? ' class="num"' : ''}>${escapeHtml(header)}</th>`)
    .join('')
  const body = snapshot.rows
    .map((row) => {
      const cells = snapshot.headers
        .map((_, index) => {
          const value = row.values[index] ?? null
          return `<td${numeric[index] ? ' class="num"' : ''}>${formatPreviewCell(value)}</td>`
        })
        .join('')
      return `<tr class="${row.kind}">${cells}</tr>`
    })
    .join('')

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(snapshot.title)} · ${escapeHtml(pkg.fileName)}</title>
  <style>
    :root { color-scheme: light; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      background: #f4f7f5;
      color: #1c1917;
      font-family: "Segoe UI", "Helvetica Neue", sans-serif;
    }
    .bar {
      position: sticky;
      top: 0;
      z-index: 2;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 14px 28px;
      background: rgba(255, 255, 255, 0.94);
      border-bottom: 1px solid #e2e8f0;
    }
    .bar p { margin: 0; color: #78716c; font-size: 13px; }
    .bar strong { color: #1c1917; font-weight: 600; }
    a.download {
      display: inline-flex;
      align-items: center;
      height: 36px;
      padding: 0 16px;
      border-radius: 8px;
      background: #007a55;
      color: white;
      font-size: 13px;
      font-weight: 600;
      text-decoration: none;
    }
    a.download:hover { background: #00583b; }
    main { width: max-content; min-width: min(1120px, calc(100% - 40px)); max-width: calc(100% - 40px); margin: 28px auto 48px; }
    .sheet {
      overflow: hidden;
      background: white;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
    }
    .mast {
      padding: 28px 32px 22px;
      background: #007a55;
      color: white;
    }
    .eyebrow {
      margin: 0 0 8px;
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      opacity: 0.82;
    }
    h1 { margin: 0; font-size: 28px; font-weight: 600; letter-spacing: -0.03em; }
    .subtitle { margin: 10px 0 0; max-width: 68ch; color: rgba(255,255,255,0.86); font-size: 14px; line-height: 1.5; }
    .meta { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 18px; }
    .meta span, .filters li {
      border-radius: 999px;
      background: rgba(255,255,255,0.14);
      padding: 4px 10px;
      font-size: 12px;
    }
    .filters {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin: 0;
      padding: 16px 32px;
      list-style: none;
      background: #f8fafc;
      border-bottom: 1px solid #e2e8f0;
      color: #44403c;
      font-size: 13px;
    }
    .filters li { background: white; border: 1px solid #e2e8f0; }
    .table-wrap { overflow-x: auto; }
    table { width: max-content; min-width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { padding: 10px 14px; text-align: left; vertical-align: middle; white-space: nowrap; }
    th {
      background: #00583b;
      color: white;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }
    th.num, td.num { text-align: right; font-variant-numeric: tabular-nums; }
    td { border-bottom: 1px solid #e2e8f0; }
    tr.group td { background: #cdf2e1; font-weight: 650; }
    tr.subgroup td { background: #e8faf2; font-weight: 600; }
    tr.totals td {
      background: #d6f3e6;
      border-top: 2px solid #007a55;
      font-weight: 650;
    }
    footer { padding: 14px 32px 18px; color: #78716c; font-size: 12px; }
  </style>
</head>
<body>
  <div class="bar">
    <p><strong>${escapeHtml(COMPANY_SHORT_NAME)}</strong> · ${escapeHtml(pkg.generatedAtLabel)} · ${escapeHtml(pkg.fileName)}</p>
    <a class="download" href="${downloadHref}" download="${escapeHtml(pkg.fileName)}">Download Excel</a>
  </div>
  <main>
    <article class="sheet">
      <header class="mast">
        <p class="eyebrow">${escapeHtml(COMPANY_SHORT_NAME)}</p>
        <h1>${escapeHtml(snapshot.title)}</h1>
        <p class="subtitle">${escapeHtml(snapshot.subtitle)}</p>
        <div class="meta">${meta}</div>
      </header>
      <ul class="filters">${filters}</ul>
      <div class="table-wrap">
        <table>
          <thead><tr>${head}</tr></thead>
          <tbody>${body}</tbody>
        </table>
      </div>
      <footer>${snapshot.rows.length.toLocaleString('en-IN')} rows in this report.</footer>
    </article>
  </main>
</body>
</html>`
}

function htmlUrl(html: string) {
  return URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }))
}

export async function openExcelReportPreview(build: () => ExcelReportSnapshot | Promise<ExcelReportSnapshot>) {
  const loadingUrl = htmlUrl(loadingDocument('Preparing the report…'))
  const previewWindow = window.open(loadingUrl, '_blank')
  if (!previewWindow) {
    URL.revokeObjectURL(loadingUrl)
    throw new Error('Allow pop-ups to preview the Excel report.')
  }

  try {
    const snapshot = await build()
    const pkg = await buildExcelPackage(snapshot)
    const reportUrl = htmlUrl(renderPreviewDocument(pkg))
    previewWindow.location.replace(reportUrl)
    window.setTimeout(() => URL.revokeObjectURL(loadingUrl), 1000)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not build the Excel preview.'
    previewWindow.location.replace(htmlUrl(loadingDocument(message)))
    throw error
  }
}
