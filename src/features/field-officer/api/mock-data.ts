import { isoDaysFromToday } from '@/lib/mock'

export type TaskActivity =
  | 'ROUGING'
  | 'STRIP_TEST_PRE_DEHAULMING'
  | 'DEHAULMING'
  | 'STRIP_TEST_POST_DEHAULMING'
  | 'HARVESTING_ADVISORY'

export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'DONE' | 'CANCELLED'

export type FieldTask = {
  id: string
  farmer: string
  field: string
  activity: TaskActivity
  startDate: string
  dueDate: string
  status: TaskStatus
}

export type FieldVisit = {
  id: string
  visitedOn: string
  farmer: string
  field: string
  village: string
  observations: string
}

export type FieldOfficerDashboard = {
  season: string
  stats: {
    assignedFarmers: number
    fields: number
    acres: number
    visitsThisMonth: number
  }
  tasks: FieldTask[]
  visits: FieldVisit[]
}

export const TASK_ACTIVITY_LABELS: Record<TaskActivity, string> = {
  ROUGING: 'Rouging',
  STRIP_TEST_PRE_DEHAULMING: 'Strip test (pre-dehaulming)',
  DEHAULMING: 'Dehaulming',
  STRIP_TEST_POST_DEHAULMING: 'Strip test (post-dehaulming)',
  HARVESTING_ADVISORY: 'Harvesting advisory',
}

export function buildFieldOfficerDashboard(season: string): FieldOfficerDashboard {
  return {
    season,
    stats: { assignedFarmers: 24, fields: 41, acres: 186.75, visitsThisMonth: 18 },
    tasks: [
      { id: 't1', farmer: 'Harjit Singh', field: 'Khet-3', activity: 'ROUGING', startDate: isoDaysFromToday(-12), dueDate: isoDaysFromToday(-2), status: 'IN_PROGRESS' },
      { id: 't2', farmer: 'Baldev Singh', field: 'Main road plot', activity: 'ROUGING', startDate: isoDaysFromToday(-10), dueDate: isoDaysFromToday(-1), status: 'PENDING' },
      { id: 't3', farmer: 'Jaspal Singh', field: 'Tubewell side', activity: 'STRIP_TEST_PRE_DEHAULMING', startDate: isoDaysFromToday(-3), dueDate: isoDaysFromToday(0), status: 'PENDING' },
      { id: 't4', farmer: 'Kuldeep Singh', field: 'North block', activity: 'ROUGING', startDate: isoDaysFromToday(-5), dueDate: isoDaysFromToday(2), status: 'IN_PROGRESS' },
      { id: 't5', farmer: 'Manpreet Kaur', field: 'Khet-1', activity: 'DEHAULMING', startDate: isoDaysFromToday(1), dueDate: isoDaysFromToday(6), status: 'PENDING' },
      { id: 't6', farmer: 'Sukhwinder Singh', field: 'Canal plot', activity: 'STRIP_TEST_PRE_DEHAULMING', startDate: isoDaysFromToday(2), dueDate: isoDaysFromToday(9), status: 'PENDING' },
      { id: 't7', farmer: 'Harjit Singh', field: 'Khet-2', activity: 'ROUGING', startDate: isoDaysFromToday(-15), dueDate: isoDaysFromToday(-6), status: 'DONE' },
    ],
    visits: [
      { id: 'v1', visitedOn: isoDaysFromToday(0), farmer: 'Harjit Singh', field: 'Khet-3', village: 'Nawanshahr', observations: 'Crop healthy, light aphid presence on the eastern edge.' },
      { id: 'v2', visitedOn: isoDaysFromToday(-1), farmer: 'Kuldeep Singh', field: 'North block', village: 'Banga', observations: 'Irrigation due in two days. Advised rouging this week.' },
      { id: 'v3', visitedOn: isoDaysFromToday(-2), farmer: 'Manpreet Kaur', field: 'Khet-1', village: 'Rahon', observations: 'Uniform emergence. No virus symptoms seen.' },
      { id: 'v4', visitedOn: isoDaysFromToday(-4), farmer: 'Baldev Singh', field: 'Main road plot', village: 'Aur', observations: 'Few off-type plants spotted; marked for removal.' },
      { id: 'v5', visitedOn: isoDaysFromToday(-6), farmer: 'Jaspal Singh', field: 'Tubewell side', village: 'Banga', observations: 'Late blight spray completed by farmer.' },
    ],
  }
}
