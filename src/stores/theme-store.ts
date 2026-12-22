import { useSyncExternalStore } from 'react'
import { create } from 'zustand'
import { createJSONStorage, devtools, persist } from 'zustand/middleware'

export type Theme = 'light' | 'dark' | 'system'
export type ResolvedTheme = Exclude<Theme, 'system'>

/** Must match the key read by the pre-paint script in `index.html`. */
export const THEME_STORAGE_KEY = 'cf-theme'

type ThemeState = {
  theme: Theme
}

type ThemeActions = {
  setTheme: (theme: Theme) => void
}

export const useThemeStore = create<ThemeState & ThemeActions>()(
  devtools(
    persist(
      (set) => ({
        theme: 'system',
        setTheme: (theme) => set({ theme }, false, 'theme/setTheme'),
      }),
      {
        name: THEME_STORAGE_KEY,
        storage: createJSONStorage(() => localStorage),
      },
    ),
    { name: 'theme-store', enabled: import.meta.env.DEV },
  ),
)

export const useTheme = () => useThemeStore((state) => state.theme)
export const useSetTheme = () => useThemeStore((state) => state.setTheme)

const darkSchemeQuery = '(prefers-color-scheme: dark)'

function subscribeToSystemScheme(onChange: () => void) {
  const media = window.matchMedia(darkSchemeQuery)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

function getSystemPrefersDark() {
  return window.matchMedia(darkSchemeQuery).matches
}

export function useResolvedTheme(): ResolvedTheme {
  const theme = useTheme()
  const systemPrefersDark = useSyncExternalStore(subscribeToSystemScheme, getSystemPrefersDark)
  if (theme === 'system') return systemPrefersDark ? 'dark' : 'light'
  return theme
}
