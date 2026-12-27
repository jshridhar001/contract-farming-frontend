import {
  Boxes,
  Bug,
  CalendarDays,
  CalendarOff,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Droplets,
  FileSignature,
  FlaskConical,
  History,
  IndianRupee,
  LayoutDashboard,
  ListChecks,
  MapPin,
  PackageCheck,
  PackageOpen,
  Repeat,
  Scissors,
  ScrollText,
  Settings2,
  ShieldCheck,
  SprayCan,
  Sprout,
  TableProperties,
  TestTubes,
  Tractor,
  Truck,
  UserCheck,
  Users,
  Warehouse,
  Wheat,
  type LucideIcon,
} from 'lucide-react'
import type { FileRoutesByTo } from '@/routeTree.gen'
import type { Area } from './roles'

export type AppPath = keyof FileRoutesByTo

export type NavItem = {
  title: string
  icon: LucideIcon
  /** Omit for modules that are not built yet; they render disabled with a "Soon" badge. */
  to?: AppPath
}

export type NavGroup = {
  label?: string
  items: NavItem[]
}

export const NAVIGATION: Record<Area, NavGroup[]> = {
  admin: [
    { items: [{ title: 'Dashboard', icon: LayoutDashboard, to: '/admin/dashboard' }] },
    {
      label: 'Programme',
      items: [
        { title: 'Seasons', icon: CalendarDays, to: '/admin/seasons' },
        { title: 'Farmers', icon: Users, to: '/admin/farmers' },
        { title: 'Seed contracts', icon: FileSignature, to: '/admin/seed-contracts' },
      ],
    },
    {
      label: 'Seed supply',
      items: [
        { title: 'Requisitions', icon: ClipboardList, to: '/admin/seed-requisitions' },
        { title: 'Cold storage', icon: Warehouse, to: '/admin/cold-storage' },
        { title: 'Dispatch', icon: Truck, to: '/admin/dispatch' },
        { title: 'Stock transfers', icon: Repeat, to: '/admin/stock-transfers' },
        { title: 'Seed supply summary', icon: TableProperties, to: '/admin/seed-supply-summary' },
      ],
    },
    {
      label: 'Field',
      items: [
        { title: 'Field officers', icon: UserCheck },
        { title: 'Task Manager', icon: ListChecks },
        { title: 'Field list', icon: MapPin, to: '/admin/fields' },
        { title: 'Plantation', icon: Sprout, to: '/admin/plantation' },
        { title: 'Spraying', icon: SprayCan, to: '/admin/spraying' },
        { title: 'Irrigation', icon: Droplets, to: '/admin/irrigation' },
        { title: 'Rouging', icon: Bug, to: '/admin/rouging' },
        { title: 'Strip Test Pre Dehaulming', icon: FlaskConical },
        { title: 'Dehaulming', icon: Scissors },
        { title: 'Strip Test Post Dehaulming', icon: TestTubes },
        { title: 'Harvesting', icon: Wheat },
      ],
    },
    {
      label: 'Produce',
      items: [
        { title: 'Incoming', icon: PackageOpen },
        { title: 'Grading', icon: PackageCheck },
        { title: 'Finance', icon: IndianRupee },
      ],
    },
    {
      label: 'Administration',
      items: [
        { title: 'Access control', icon: ShieldCheck, to: '/admin/access-control' },
        { title: 'Masters', icon: Settings2, to: '/admin/masters' },
        { title: 'Activity log', icon: History, to: '/admin/activity-log' },
      ],
    },
  ],
  'field-officer': [
    {
      items: [
        { title: 'Dashboard', icon: LayoutDashboard, to: '/field-officer/dashboard' },
        { title: 'Attendance', icon: Clock },
        { title: 'Leave', icon: CalendarOff },
      ],
    },
    {
      label: 'My work',
      items: [
        { title: 'My farmers', icon: Users },
        { title: 'Fields', icon: MapPin },
        { title: 'Field visits', icon: ClipboardCheck },
        { title: 'Tasks', icon: ListChecks },
      ],
    },
  ],
  'seed-supply': [
    { items: [{ title: 'Dashboard', icon: LayoutDashboard, to: '/seed-supply/dashboard' }] },
    {
      label: 'Seed supply',
      items: [
        { title: 'Seed contracts', icon: FileSignature },
        { title: 'Requisitions', icon: ClipboardList },
        { title: 'Cold storage', icon: Warehouse },
        { title: 'Nikasi', icon: Boxes },
        { title: 'Dispatch', icon: Truck },
        { title: 'Stock transfers', icon: Repeat },
      ],
    },
  ],
  'field-ops': [
    { items: [{ title: 'Dashboard', icon: LayoutDashboard, to: '/field-ops/dashboard' }] },
    {
      label: 'Field operations',
      items: [
        { title: 'Field officers', icon: UserCheck },
        { title: 'Assignments', icon: Users },
        { title: 'Fields', icon: MapPin },
        { title: 'Plantations', icon: Tractor },
        { title: 'Tasks', icon: ListChecks },
        { title: 'Leave approvals', icon: CalendarOff },
      ],
    },
  ],
  settlements: [
    { items: [{ title: 'Dashboard', icon: LayoutDashboard, to: '/settlements/dashboard' }] },
    {
      label: 'Settlements',
      items: [
        { title: 'Incoming', icon: PackageOpen },
        { title: 'Grading', icon: PackageCheck },
        { title: 'Finance report', icon: ScrollText },
      ],
    },
  ],
}
