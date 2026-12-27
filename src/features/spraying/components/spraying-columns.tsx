import { Link } from '@tanstack/react-router'
import { createColumnHelper } from '@tanstack/react-table'
import { Blank } from '@/features/farmers/components/farmer-table/farmer-table-cells'
import { blankAwareLabel } from '@/features/farmers/components/farmer-table/labels'
import type { FarmerTableFeatures } from '@/features/farmers/components/farmer-table/table-features'
import { formatDate, formatDecimal } from '@/lib/format'
import type { SprayProgramme } from '../api/types'
import {
  LATE_BLIGHT_LABELS,
  dueLabel,
  latestBlight,
  nextOpenRow,
  programmeStatus,
} from '../lib/schedule'
import { ScheduleStatusBadge } from './schedule-status-badge'

const helper = createColumnHelper<FarmerTableFeatures, SprayProgramme>()

const textColumn = (id: string, header: string, read: (row: SprayProgramme) => string) =>
  helper.accessor(read, {
    id,
    header,
    sortFn: 'alphanumeric',
    meta: { filterLabel: header, filterValueFormatter: blankAwareLabel },
    cell: ({ getValue }) => getValue() || <Blank />,
  })

export const sprayingColumns = () =>
  helper.columns([
    textColumn('family', 'Family', (row) => row.plantation.field.farmer.family.name),
    helper.accessor((row) => row.plantation.field.farmer.name, {
      id: 'farmer',
      header: 'Farmer',
      sortFn: 'text',
      meta: { filterLabel: 'Farmer' },
      cell: ({ row, getValue }) => (
        <Link
          to="/admin/spraying/$plantationId"
          params={{ plantationId: row.original.id }}
          className="font-sans font-medium underline-offset-4 hover:underline"
        >
          {getValue()}
        </Link>
      ),
    }),
    textColumn('accountNumber', 'Account number', (row) => row.plantation.field.farmer.accountNumber),
    textColumn('station', 'Station', (row) => row.plantation.field.farmer.station.name),
    helper.accessor((row) => row.plantation.field.name, {
      id: 'field',
      header: 'Field',
      sortFn: 'alphanumeric',
      meta: { filterLabel: 'Field' },
      cell: ({ row, getValue }) => (
        <Link
          to="/admin/spraying/$plantationId"
          params={{ plantationId: row.original.id }}
          className="font-sans font-medium underline-offset-4 hover:underline"
        >
          {getValue()}
        </Link>
      ),
    }),
    textColumn('variety', 'Variety', (row) => row.plantation.variety.name),
    helper.accessor((row) => row.plantation.acresPlanted, {
      id: 'acres',
      header: 'Acres',
      sortFn: 'basic',
      enableGrouping: false,
      meta: { filterLabel: 'Acres', align: 'end' },
      cell: ({ getValue }) => (
        <span className="font-secondary tabular-nums">{formatDecimal(getValue())}</span>
      ),
    }),
    helper.accessor((row) => row.plantation.startDate, {
      id: 'planted',
      header: 'Planted',
      sortFn: 'text',
      meta: { filterLabel: 'Planted' },
      cell: ({ getValue }) => formatDate(getValue()),
    }),
    helper.accessor((row) => {
      const next = nextOpenRow(row)
      return next ? dueLabel(next) : ''
    }, {
      id: 'nextDue',
      header: 'Next due',
      sortFn: 'text',
      meta: { filterLabel: 'Next due' },
      cell: ({ getValue }) => getValue() || <Blank />,
    }),
    helper.accessor((row) => nextOpenRow(row)?.work ?? '', {
      id: 'nextWork',
      header: 'Next work',
      sortFn: 'text',
      meta: { filterLabel: 'Next work' },
      cell: ({ getValue }) => getValue() || <Blank />,
    }),
    helper.accessor((row) => {
      const blight = latestBlight(row)
      return blight ? LATE_BLIGHT_LABELS[blight] : ''
    }, {
      id: 'blight',
      header: 'Blight seen',
      sortFn: 'text',
      meta: { filterLabel: 'Blight seen' },
      cell: ({ getValue }) => getValue() || <Blank />,
    }),
    helper.accessor((row) => programmeStatus(row), {
      id: 'status',
      header: 'Status',
      sortFn: 'text',
      meta: { filterLabel: 'Status' },
      cell: ({ getValue }) => <ScheduleStatusBadge status={getValue()} />,
    }),
    textColumn('officer', 'Officer', (row) => row.plantation.field.assignedOfficer.name),
  ])
