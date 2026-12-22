import { create } from 'zustand'
import { createJSONStorage, devtools, persist } from 'zustand/middleware'
import type { Role } from '@/config/roles'

export type SessionUser = {
  id: string
  name: string
  email: string
  role: Role
}

type SessionState = {
  /** Mock signed-in user. Replaced by the `/api/me` session query once auth is wired. */
  user: SessionUser | null
  selectedSeason: string
}

type SessionActions = {
  setUser: (user: SessionUser | null) => void
  setRole: (role: Role) => void
  setSelectedSeason: (season: string) => void
}

export const useSessionStore = create<SessionState & SessionActions>()(
  devtools(
    persist(
      (set) => ({
        user: null,
        selectedSeason: '2026-27',
        setUser: (user) => set({ user }, false, 'session/setUser'),
        setRole: (role) =>
          set(
            (state) => ({ user: state.user ? { ...state.user, role } : null }),
            false,
            'session/setRole',
          ),
        setSelectedSeason: (selectedSeason) =>
          set({ selectedSeason }, false, 'session/setSelectedSeason'),
      }),
      {
        name: 'cf-session',
        storage: createJSONStorage(() => localStorage),
      },
    ),
    { name: 'session-store', enabled: import.meta.env.DEV },
  ),
)

export const useSelectedSeason = () => useSessionStore((state) => state.selectedSeason)
export const useSetSelectedSeason = () => useSessionStore((state) => state.setSelectedSeason)
