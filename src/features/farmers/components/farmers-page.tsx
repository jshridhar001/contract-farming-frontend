import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { BookUser, Handshake, UserPlus } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { SeasonGate } from '@/components/shared/season-gate'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  HistorySheet,
  type HistoryTarget,
} from '@/features/activity-log/components/history-sheet'
import { DeleteMasterDialog } from '@/features/masters/components/delete-master-dialog'
import { seasonsQueryOptions } from '@/features/seasons/api/seasons.queries'
import { useSelectedSeason } from '@/stores/session-store'
import { deleteFarmerMutationOptions } from '../api/farmers.mutations'
import { DEFAULT_FARMER_TAB, FARMER_TABS, type FarmerTab } from '../schemas'
import { ContractedFarmersTab } from './contracted-farmers-tab'
import type { FarmerActions, FarmerRef } from './farmer-actions'
import { FarmerDetailsSheet } from './farmer-details-sheet'
import { FarmerFormSheet, type FarmerFormTarget } from './farmer-form-sheet'
import { FarmerStatusDialog } from './farmer-status-dialog'
import { FarmersMasterTab } from './farmers-master-tab'

type FarmersPageProps = {
  tab: FarmerTab | undefined
  onTabChange: (tab: FarmerTab) => void
}

export function FarmersPage({ tab = DEFAULT_FARMER_TAB, onTabChange }: FarmersPageProps) {
  const queryClient = useQueryClient()
  const selectedSeason = useSelectedSeason()
  const { data: seasons } = useQuery(seasonsQueryOptions())
  const season = seasons?.find((candidate) => candidate.name === selectedSeason)

  const [detailsFarmerId, setDetailsFarmerId] = useState<string | null>(null)
  const [formTarget, setFormTarget] = useState<FarmerFormTarget | null>(null)
  const [historyTarget, setHistoryTarget] = useState<HistoryTarget | null>(null)
  const [statusTarget, setStatusTarget] = useState<FarmerRef | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<FarmerRef | null>(null)
  const remove = useMutation(deleteFarmerMutationOptions(queryClient))

  const actions: FarmerActions = {
    onView: setDetailsFarmerId,
    onEdit: (farmerId) => {
      setDetailsFarmerId(null)
      setFormTarget({ mode: 'edit', farmerId })
    },
    onHistory: ({ id, name }) => {
      setDetailsFarmerId(null)
      setHistoryTarget({ module: 'farmers', entityId: id, noun: 'Farmer', name })
    },
    onChangeStatus: setStatusTarget,
    onDelete: (farmer) => {
      remove.reset()
      setDeleteTarget(farmer)
    },
  }

  const confirmDelete = () => {
    if (!deleteTarget) return
    remove.mutate(deleteTarget.id, {
      onSuccess: () => {
        if (deleteTarget.id === detailsFarmerId) setDetailsFarmerId(null)
        setDeleteTarget(null)
      },
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Farmers"
        description="Everyone we contract with this season, and the master list of every farmer we have ever registered."
        actions={
          <Button onClick={() => setFormTarget({ mode: 'create' })}>
            <UserPlus aria-hidden />
            Add farmer
          </Button>
        }
      />

      <Tabs
        value={tab}
        onValueChange={(value) => {
          const next = FARMER_TABS.find((candidate) => candidate === value)
          if (next) onTabChange(next)
        }}
        className="gap-4"
      >
        <TabsList className="w-full sm:w-fit">
          <TabsTrigger value="contracted" className="px-3">
            <Handshake aria-hidden />
            Contracted farmers · {selectedSeason}
          </TabsTrigger>
          <TabsTrigger value="master" className="px-3">
            <BookUser aria-hidden />
            Farmers master
          </TabsTrigger>
        </TabsList>

        <TabsContent value="contracted">
          <SeasonGate missingDescription="Farmers are contracted per season. Create the season to start adding farmers to it.">
            {(current) => <ContractedFarmersTab season={current} actions={actions} />}
          </SeasonGate>
        </TabsContent>
        <TabsContent value="master">
          <FarmersMasterTab season={season} actions={actions} />
        </TabsContent>
      </Tabs>

      <FarmerDetailsSheet
        farmerId={detailsFarmerId}
        actions={actions}
        onClose={() => setDetailsFarmerId(null)}
      />
      <FarmerFormSheet target={formTarget} season={season} onClose={() => setFormTarget(null)} />
      <HistorySheet target={historyTarget} onClose={() => setHistoryTarget(null)} />
      <FarmerStatusDialog farmer={statusTarget} onClose={() => setStatusTarget(null)} />
      <DeleteMasterDialog
        name={deleteTarget ? deleteTarget.name : null}
        noun="farmer"
        isPending={remove.isPending}
        error={remove.error?.message ?? null}
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  )
}
