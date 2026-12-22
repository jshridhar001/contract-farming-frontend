import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

type UiState = {
  sidebarOpen: boolean
}

type UiActions = {
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
}

export const useUiStore = create<UiState & UiActions>()(
  devtools(
    (set) => ({
      sidebarOpen: true,
      toggleSidebar: () =>
        set((state) => ({ sidebarOpen: !state.sidebarOpen }), false, 'ui/toggleSidebar'),
      setSidebarOpen: (open) => set({ sidebarOpen: open }, false, 'ui/setSidebarOpen'),
    }),
    { name: 'ui-store', enabled: import.meta.env.DEV },
  ),
)

export const useSidebarOpen = () => useUiStore((state) => state.sidebarOpen)
export const useToggleSidebar = () => useUiStore((state) => state.toggleSidebar)
export const useSetSidebarOpen = () => useUiStore((state) => state.setSidebarOpen)
