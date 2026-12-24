type Ref = { id: string; name: string }

/** A farmer on the season roster, as the field list and add form need them. */
export type FieldFarmer = {
  id: string
  name: string
  accountNumber: string
  family: Ref
  station: Ref
  village: Ref
}

export type FieldOfficer = Ref

/** One land parcel registered for a farmer in a season. */
export type FarmerField = {
  id: string
  farmingSeasonId: string
  farmer: FieldFarmer
  name: string
  geoLocation: string | null
  acres: number
  assignedOfficer: FieldOfficer
  createdBy: Ref
  createdAt: string
  updatedAt: string
}

export type CreateFarmerFieldBody = {
  farmingSeasonId: string
  farmerId: string
  name: string
  geoLocation: string | null
  acres: number
  assignedOfficerId: string
}

export type UpdateFarmerFieldBody = {
  name?: string
  geoLocation?: string | null
  acres?: number
  assignedOfficerId?: string
}
