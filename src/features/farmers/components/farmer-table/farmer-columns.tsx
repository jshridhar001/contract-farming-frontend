import type { ColumnHelper, RowData } from '@tanstack/react-table'
import { formatDate } from '@/lib/format'
import type { FarmerListRow } from '../../api/types'
import { Blank } from './farmer-table-cells'
import { ACCOUNT_TYPE_LABELS, blankAwareLabel, dayLabel, localDayKey } from './labels'
import type { FarmerTableFeatures } from './table-features'

/**
 * The farmer columns both farmer tables share, in display order. `getFarmer` reads the
 * farmer out of the table's row type.
 */
export function farmerColumns<TData extends RowData>(
  helper: ColumnHelper<FarmerTableFeatures, TData>,
  getFarmer: (row: TData) => FarmerListRow,
  onOpen: (farmerId: string) => void,
) {
  const textColumn = (
    id: string,
    header: string,
    read: (farmer: FarmerListRow) => string | null | undefined,
    sortFn: 'text' | 'alphanumeric' = 'text',
  ) =>
    helper.accessor((row) => read(getFarmer(row)) ?? '', {
      id,
      header,
      sortFn,
      meta: { filterLabel: header, filterValueFormatter: blankAwareLabel },
      cell: ({ getValue }) => getValue() || <Blank />,
    })

  const dateColumn = (id: 'createdAt' | 'updatedAt', header: string) =>
    helper.accessor((row) => localDayKey(getFarmer(row)[id]), {
      id,
      header,
      sortFn: 'text',
      meta: { filterLabel: header, filterValueFormatter: dayLabel },
      cell: ({ row }) => formatDate(getFarmer(row.original)[id]),
    })

  return [
    textColumn('family', 'Family', (farmer) => farmer.family.name),
    helper.accessor((row) => getFarmer(row).name, {
      id: 'farmer',
      header: 'Farmer',
      sortFn: 'text',
      meta: { filterLabel: 'Farmer' },
      cell: ({ row, getValue }) => (
        <button
          type="button"
          className="text-left font-sans font-medium underline-offset-4 hover:underline"
          onClick={() => onOpen(getFarmer(row.original).id)}
        >
          {getValue()}
        </button>
      ),
    }),
    textColumn('accountNumber', 'Account number', (farmer) => farmer.accountNumber, 'alphanumeric'),
    textColumn('mobile', 'Mobile', (farmer) => farmer.mobileNumber, 'alphanumeric'),
    textColumn('aadhar', 'Aadhaar', (farmer) => farmer.aadharNumber, 'alphanumeric'),
    textColumn('pan', 'PAN', (farmer) => farmer.panNumber),
    textColumn('bankName', 'Bank name', (farmer) => farmer.bankName),
    textColumn(
      'bankAccountNumber',
      'Bank account number',
      (farmer) => farmer.bankAccountNumber,
      'alphanumeric',
    ),
    textColumn('ifsc', 'IFSC code', (farmer) => farmer.ifscCode),
    helper.accessor((row) => getFarmer(row).accountType, {
      id: 'accountType',
      header: 'Account type',
      sortFn: 'text',
      meta: {
        filterLabel: 'Account type',
        filterValueFormatter: (value) =>
          value === 'FAMILY_PRIMARY' || value === 'FAMILY_MEMBER'
            ? ACCOUNT_TYPE_LABELS[value]
            : 'Blank',
      },
      cell: ({ getValue }) => <span className="font-sans">{ACCOUNT_TYPE_LABELS[getValue()]}</span>,
    }),
    textColumn('state', 'State', (farmer) => farmer.state.name),
    textColumn('district', 'District', (farmer) => farmer.district.name),
    textColumn('station', 'Station', (farmer) => farmer.station.name),
    textColumn('policeStation', 'Police station', (farmer) => farmer.policeStation?.name),
    textColumn('pincode', 'Pincode', (farmer) => farmer.pincode?.code, 'alphanumeric'),
    textColumn('postOffice', 'Post office', (farmer) => farmer.postOffice?.name),
    textColumn('village', 'Village', (farmer) => farmer.village.name),
    dateColumn('createdAt', 'Created'),
    dateColumn('updatedAt', 'Updated'),
    textColumn('createdBy', 'Created by', (farmer) => farmer.createdBy.name),
  ]
}
