import { isoDaysFromToday } from '@/lib/mock'

export type OfficerDayStatus = 'PRESENT' | 'ON_LEAVE' | 'ABSENT' | 'NOT_CHECKED_IN'

export type OfficerToday = {
  id: string
  name: string
  station: string
  checkInAt: string | null
  kmsTravelled: number | null
  status: OfficerDayStatus
}

export type OverdueByOfficer = {
  officerId: string
  name: string
  overdue: number
  open: number
}

export type LeaveRequest = {
  id: string
  officer: string
  fromDate: string
  toDate: string
  days: number
  reason: string
}

export type FieldOpsDashboard = {
  season: string
  stats: {
    officers: number
    presentToday: number
    overdueTasks: number
    plantations: number
    pendingLeave: number
  }
  officersToday: OfficerToday[]
  overdueByOfficer: OverdueByOfficer[]
  leaveRequests: LeaveRequest[]
}

export function buildFieldOpsDashboard(season: string): FieldOpsDashboard {
  const officersToday: OfficerToday[] = [
    { id: 'o1', name: 'Amandeep Singh', station: 'Nawanshahr', checkInAt: '08:42', kmsTravelled: 46.5, status: 'PRESENT' },
    { id: 'o2', name: 'Simran Gill', station: 'Banga', checkInAt: '08:15', kmsTravelled: 38, status: 'PRESENT' },
    { id: 'o3', name: 'Ravinder Kumar', station: 'Hoshiarpur', checkInAt: null, kmsTravelled: null, status: 'ON_LEAVE' },
    { id: 'o4', name: 'Parminder Singh', station: 'Phagwara', checkInAt: '09:05', kmsTravelled: 22.25, status: 'PRESENT' },
    { id: 'o5', name: 'Harpreet Kaur', station: 'Jalandhar', checkInAt: null, kmsTravelled: null, status: 'NOT_CHECKED_IN' },
    { id: 'o6', name: 'Gagandeep Singh', station: 'Rahon', checkInAt: '08:58', kmsTravelled: 51.75, status: 'PRESENT' },
    { id: 'o7', name: 'Lovepreet Singh', station: 'Aur', checkInAt: null, kmsTravelled: null, status: 'ABSENT' },
  ]

  return {
    season,
    stats: {
      officers: officersToday.length,
      presentToday: officersToday.filter((officer) => officer.status === 'PRESENT').length,
      overdueTasks: 14,
      plantations: 612,
      pendingLeave: 3,
    },
    officersToday,
    overdueByOfficer: [
      { officerId: 'o3', name: 'Ravinder Kumar', overdue: 5, open: 12 },
      { officerId: 'o5', name: 'Harpreet Kaur', overdue: 4, open: 15 },
      { officerId: 'o1', name: 'Amandeep Singh', overdue: 2, open: 9 },
      { officerId: 'o7', name: 'Lovepreet Singh', overdue: 2, open: 11 },
      { officerId: 'o4', name: 'Parminder Singh', overdue: 1, open: 8 },
    ],
    leaveRequests: [
      { id: 'l1', officer: 'Simran Gill', fromDate: isoDaysFromToday(3), toDate: isoDaysFromToday(5), days: 3, reason: 'Family function' },
      { id: 'l2', officer: 'Gagandeep Singh', fromDate: isoDaysFromToday(7), toDate: isoDaysFromToday(7), days: 1, reason: 'Medical appointment' },
      { id: 'l3', officer: 'Parminder Singh', fromDate: isoDaysFromToday(10), toDate: isoDaysFromToday(13), days: 4, reason: 'Personal work' },
    ],
  }
}
