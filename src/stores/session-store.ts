import { create } from 'zustand'
import { createJSONStorage, devtools, persist } from 'zustand/middleware'

type SessionState = {
  selectedSeason: string
}

type SessionActions = {
  setSelectedSeason: (season: string) => void
}

export const useSessionStore = create<SessionState & SessionActions>()(
  devtools(
    persist(
      (set) => ({
        selectedSeason: '2026-27',
        setSelectedSeason: (selectedSeason) =>
          set({ selectedSeason }, false, 'session/setSelectedSeason'),
      }),
      {
        name: 'cf-session',
        storage: createJSONStorage(() => localStorage),
        partialize: (state) => ({ selectedSeason: state.selectedSeason }),
      },
    ),
    { name: 'session-store', enabled: import.meta.env.DEV },
  ),
)

export const useSelectedSeason = () => useSessionStore((state) => state.selectedSeason)
export const useSetSelectedSeason = () => useSessionStore((state) => state.setSelectedSeason)
