export type ActivityAction =
  | 'CREATE'
  | 'UPDATE'
  | 'DEACTIVATE'
  | 'REACTIVATE'
  | 'LOGIN'
  | 'LOGOUT'
  | 'BAN'
  | 'UNBAN'

export type ActivityLogEntry = {
  id: string
  actor: string
  action: ActivityAction
  entityType: string
  summary: string
  createdAt: string
}

export type SeasonStage = {
  key: string
  label: string
  percent: number
}

export type AdminDashboard = {
  season: string
  stats: {
    rosterFarmers: number
    contractedAcres: number
    bagsDispatched: number
    pendingRequisitions: number
  }
  stages: SeasonStage[]
  activity: ActivityLogEntry[]
}

const ACTIVITY: ActivityLogEntry[] = [
  { id: 'a1', actor: 'Rohit Sharma', action: 'CREATE', entityType: 'Seed dispatch', summary: 'Dispatch DSP-0142 created for truck PB10 AB 4521', createdAt: '2026-12-22T09:42:00' },
  { id: 'a2', actor: 'Gurpreet Kaur', action: 'UPDATE', entityType: 'Requisition', summary: 'Requisition REQ-0388 approved for 120 bags', createdAt: '2026-12-22T09:15:00' },
  { id: 'a3', actor: 'Amandeep Singh', action: 'CREATE', entityType: 'Field visit', summary: 'Visit recorded on field Khet-3 of Harjit Singh', createdAt: '2026-12-22T08:50:00' },
  { id: 'a4', actor: 'Neha Verma', action: 'CREATE', entityType: 'Farmer', summary: 'Farmer Baldev Singh added to the 2026-27 roster', createdAt: '2026-12-21T17:30:00' },
  { id: 'a5', actor: 'Rohit Sharma', action: 'UPDATE', entityType: 'Cold storage', summary: 'Nikasi gate pass NGP-0211 removed 80 bags', createdAt: '2026-12-21T16:05:00' },
  { id: 'a6', actor: 'Gurpreet Kaur', action: 'DEACTIVATE', entityType: 'Variety', summary: 'Variety Kufri Pukhraj retired', createdAt: '2026-12-21T14:22:00' },
  { id: 'a7', actor: 'Amandeep Singh', action: 'LOGIN', entityType: 'Session', summary: 'Signed in from Android device', createdAt: '2026-12-21T07:58:00' },
  { id: 'a8', actor: 'Neha Verma', action: 'CREATE', entityType: 'Contract', summary: 'Acre contract for 12.50 acres of Kufri Jyoti signed', createdAt: '2026-12-20T15:40:00' },
  { id: 'a9', actor: 'Simran Gill', action: 'UPDATE', entityType: 'Leave', summary: 'Leave request for 3 days approved', createdAt: '2026-12-20T11:10:00' },
  { id: 'a10', actor: 'Rohit Sharma', action: 'CREATE', entityType: 'Stock transfer', summary: '25 bags moved from Jaspal Singh to Kuldeep Singh', createdAt: '2026-12-20T10:02:00' },
  { id: 'a11', actor: 'Gurpreet Kaur', action: 'BAN', entityType: 'User', summary: 'User temp.officer suspended', createdAt: '2026-12-19T18:45:00' },
  { id: 'a12', actor: 'Neha Verma', action: 'UPDATE', entityType: 'Finance', summary: 'Rate for SEED_BAGS updated to ₹1,450.00', createdAt: '2026-12-19T12:30:00' },
]

export function buildAdminDashboard(season: string): AdminDashboard {
  const isCurrent = season === '2026-27'
  return {
    season,
    stats: isCurrent
      ? { rosterFarmers: 486, contractedAcres: 3240.5, bagsDispatched: 52_180, pendingRequisitions: 37 }
      : { rosterFarmers: 412, contractedAcres: 2875, bagsDispatched: 46_920, pendingRequisitions: 0 },
    stages: [
      { key: 'contracts', label: 'Contracts signed', percent: isCurrent ? 94 : 100 },
      { key: 'dispatch', label: 'Seed dispatched', percent: isCurrent ? 81 : 100 },
      { key: 'plantation', label: 'Plantation recorded', percent: isCurrent ? 66 : 100 },
      { key: 'field-ops', label: 'Field operations', percent: isCurrent ? 32 : 100 },
      { key: 'incoming', label: 'Incoming received', percent: isCurrent ? 0 : 100 },
      { key: 'grading', label: 'Grading complete', percent: isCurrent ? 0 : 96 },
    ],
    activity: isCurrent ? ACTIVITY : ACTIVITY.slice(6),
  }
}
