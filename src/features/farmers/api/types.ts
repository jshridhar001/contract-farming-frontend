export const FARMER_STATUSES = ['ACTIVE', 'INACTIVE', 'BLACKLISTED'] as const

export type FarmerStatus = (typeof FARMER_STATUSES)[number]

export const ROSTER_STATUSES = ['SELECTED', 'WITHDRAWN'] as const

export type RosterStatus = (typeof ROSTER_STATUSES)[number]

export type FarmerAccountType = 'FAMILY_PRIMARY' | 'FAMILY_MEMBER'

type Ref = { id: string; name: string }

export type FarmerFields = {
  name: string
  accountNumber: string
  mobileNumber: string
  aadharNumber: string | null
  panNumber: string | null
  bankName: string
  bankAccountNumber: string
  ifscCode: string
  stationId: string
  villageId: string
}

export type FarmerRecord = FarmerFields & {
  id: string
  accountType: FarmerAccountType
  status: FarmerStatus
  familyId: string
  createdById: string
  createdAt: string
  updatedAt: string
}

/** The farmer's address, read through their village. */
export type FarmerPlaces = {
  state: Ref
  district: Ref
  policeStation: Ref | null
  pincode: { id: string; code: string } | null
  postOffice: Ref | null
}

/** A farmer as listed in both farmer tables. */
export type FarmerListRow = FarmerRecord &
  FarmerPlaces & {
    station: Ref
    village: Ref
    family: Ref
    createdBy: Ref
  }

/** A row of the farmers master; `roster*` describe the season sent with the request. */
export type Farmer = FarmerListRow & {
  rosterId: string | null
  rosterStatus: RosterStatus | null
}

export type FamilyMember = {
  id: string
  name: string
  accountNumber: string
  accountType: FarmerAccountType
  status: FarmerStatus
}

export type FarmerSeason = {
  id: string
  status: RosterStatus
  remarks: string | null
  createdAt: string
  farmingSeason: Ref
}

export type FarmerDetails = FarmerRecord & {
  station: Ref
  village: Ref
  family: Ref & { members: FamilyMember[] }
  seasons: FarmerSeason[]
  createdBy: Ref | null
}

/** A farmer on a season's roster, with their contract totals for that season. */
export type RosterEntry = {
  id: string
  farmingSeasonId: string
  status: RosterStatus
  remarks: string | null
  createdAt: string
  updatedAt: string
  farmer: FarmerListRow
  contractCount: number
  contractedAcres: number
  contractedBags: number
}

export type FarmerOption = {
  id: string
  name: string
  accountNumber: string
  villageName: string
}

export type FamilyOption = {
  id: string
  name: string
  primaryName: string | null
  memberCount: number
}

export type VillageOption = {
  id: string
  name: string
  districtId: string
  stationId: string | null
}

export type AddToRosterResult = {
  added: number
  reselected: number
  skipped: number
}

/** Start a new family with the farmer as its primary account, or join an existing one. */
export type FarmerFamilyChoice =
  | { mode: 'new'; name: string }
  | { mode: 'existing'; familyId: string }

export type CreateFarmerBody = FarmerFields & {
  family: FarmerFamilyChoice
  farmingSeasonId?: string
}

/** Only the changed fields; `family` moves the farmer to another family. */
export type UpdateFarmerBody = Partial<FarmerFields> & { family?: FarmerFamilyChoice }

export type UpdateFarmerResult = FarmerRecord & {
  familyChange: {
    familyName: string
    previousFamilyName: string | null
    /** The member who took over as primary of the family the farmer left. */
    promotedPrimary: Ref | null
  } | null
}
