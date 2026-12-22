import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import {
  Building2,
  CalendarClock,
  ClipboardCheck,
  Hash,
  House,
  IndianRupee,
  Layers,
  Mail,
  Map as MapIcon,
  MapPin,
  MapPinned,
  Package,
  Ruler,
  Scale,
  Shapes,
  Shield,
  Sprout,
  Warehouse,
  type LucideIcon,
} from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { SeasonGate } from '@/components/shared/season-gate'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { cn } from '@/lib/utils'
import type { MasterRecord } from '../api/types'
import type { MasterResource } from '../lib/resource'
import {
  bagTypesResource,
  districtsResource,
  facilitiesResource,
  financeParticularsResource,
  generationsResource,
  gradersResource,
  locationsResource,
  pincodesResource,
  policeStationsResource,
  postOfficesResource,
  seedSizesResource,
  statesResource,
  stationsResource,
  tuberSizesResource,
  varietiesResource,
  varietySeedSizesResource,
  villagesResource,
} from '../lib/resources'
import { DEFAULT_MASTER_TAB, MASTER_TABS, type MasterTabKey } from '../schemas'
import { MasterTab } from './master-tab'
import { TaskScheduleTab } from './task-schedule-tab'

type TabDef = {
  key: MasterTabKey
  label: string
  icon: LucideIcon
} & (
  | { seasonScoped?: false; render: () => ReactNode }
  | { seasonScoped: true; render: (season: Season) => ReactNode }
)

type TabGroup = { label: string; tabs: ReadonlyArray<TabDef> }

function masterTab<TRow extends MasterRecord>(
  resource: MasterResource<TRow>,
  icon: LucideIcon,
): TabDef {
  const base = { key: resource.key, label: resource.pluralLabel, icon }
  if (!resource.seasonScoped) return { ...base, render: () => <MasterTab resource={resource} /> }
  return {
    ...base,
    seasonScoped: true,
    render: (season) => <MasterTab resource={resource} season={season} />,
  }
}

const GROUPS: ReadonlyArray<TabGroup> = [
  {
    label: 'Crop & operations',
    tabs: [
      masterTab(varietiesResource, Sprout),
      masterTab(seedSizesResource, Ruler),
      masterTab(generationsResource, Layers),
      masterTab(tuberSizesResource, Shapes),
      masterTab(facilitiesResource, Warehouse),
      masterTab(locationsResource, MapPin),
      masterTab(bagTypesResource, Package),
      masterTab(gradersResource, ClipboardCheck),
    ],
  },
  {
    label: 'Geography',
    tabs: [
      masterTab(statesResource, MapIcon),
      masterTab(districtsResource, MapPinned),
      masterTab(stationsResource, Building2),
      masterTab(policeStationsResource, Shield),
      masterTab(pincodesResource, Hash),
      masterTab(postOfficesResource, Mail),
      masterTab(villagesResource, House),
    ],
  },
  {
    label: 'Season settings',
    tabs: [
      masterTab(varietySeedSizesResource, Scale),
      masterTab(financeParticularsResource, IndianRupee),
      {
        key: 'task-schedule',
        label: 'Task schedule',
        icon: CalendarClock,
        seasonScoped: true,
        render: (season) => <TaskScheduleTab season={season} />,
      },
    ],
  },
]

const TABS = GROUPS.flatMap((group) => group.tabs)

const tabItems = TABS.map((tab) => ({ value: tab.key, label: tab.label }))

type MastersPageProps = {
  tab: MasterTabKey | undefined
  onTabChange: (tab: MasterTabKey) => void
}

export function MastersPage({ tab: tabKey = DEFAULT_MASTER_TAB, onTabChange }: MastersPageProps) {
  const tab = TABS.find((candidate) => candidate.key === tabKey) ?? TABS[0]

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Masters"
        description="Reference lists used across the app. Unused records can be deleted; records already in use are deactivated instead, so past records keep their links."
      />

      <Select
        items={tabItems}
        value={tab.key}
        onValueChange={(value) => {
          const next = MASTER_TABS.find((candidate) => candidate === value)
          if (next) onTabChange(next)
        }}
      >
        <SelectTrigger aria-label="Choose a master" className="w-full lg:hidden">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {GROUPS.map((group) => (
            <SelectGroup key={group.label}>
              <SelectLabel>{group.label}</SelectLabel>
              {group.tabs.map((item) => (
                <SelectItem key={item.key} value={item.key}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          ))}
        </SelectContent>
      </Select>

      <div className="flex gap-8">
        <nav aria-label="Masters" className="hidden w-52 shrink-0 flex-col gap-5 lg:flex">
          {GROUPS.map((group) => (
            <div key={group.label} className="flex flex-col gap-1">
              <h2 className="px-2 text-xs font-medium text-muted-foreground uppercase">
                {group.label}
              </h2>
              {group.tabs.map((item) => {
                const isCurrent = item.key === tab.key
                return (
                  <Link
                    key={item.key}
                    to="/admin/masters"
                    search={{ tab: item.key === DEFAULT_MASTER_TAB ? undefined : item.key }}
                    replace
                    activeOptions={{ explicitUndefined: true }}
                    className={cn(
                      'flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
                      isCurrent && 'bg-muted font-medium text-foreground',
                    )}
                  >
                    <item.icon className="size-4" aria-hidden />
                    {item.label}
                  </Link>
                )
              })}
            </div>
          ))}
        </nav>

        <section className="min-w-0 flex-1">
          {tab.seasonScoped ? (
            <SeasonGate
              key={tab.key}
              missingDescription="Season settings are saved per season. Create the season to start adding its seed rates, finance particulars and task schedule."
            >
              {tab.render}
            </SeasonGate>
          ) : (
            <div key={tab.key}>{tab.render()}</div>
          )}
        </section>
      </div>
    </div>
  )
}
