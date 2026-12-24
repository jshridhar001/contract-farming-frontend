import { useEffect } from 'react'
import { create } from 'zustand'
import { createJSONStorage, devtools, persist } from 'zustand/middleware'

type PageSearch = Record<string, unknown>

type ViewState = {
  /** Filters and table settings by view key; a missing key means the view's default. */
  views: Record<string, unknown>
  /** The last search params of a page by path, so its sidebar link can return to them. */
  pageSearch: Partial<Record<string, PageSearch>>
}

const EMPTY: ViewState = { views: {}, pageSearch: {} }

/** Kept in sessionStorage: survives navigation and refresh, and ends with the browser tab. */
const useViewStateStore = create<ViewState>()(
  devtools(
    persist(() => EMPTY, {
      name: 'cf-views',
      version: 1,
      storage: createJSONStorage(() => sessionStorage),
    }),
    { name: 'view-state-store', enabled: import.meta.env.DEV },
  ),
)

type Updater<T> = T | ((current: T) => T)

export function applyUpdater<T>(updater: Updater<T>, current: T): T {
  return typeof updater === 'function' ? (updater as (current: T) => T)(current) : updater
}

/**
 * `useState` that is still there after leaving the page. Values must survive JSON, and an
 * object `defaultValue` must keep its identity between renders. Change `key` when the shape
 * of the value changes.
 */
export function useRememberedState<T>(key: string, defaultValue: T) {
  const read = ({ views }: ViewState) => (key in views ? (views[key] as T) : defaultValue)
  const value = useViewStateStore(read)

  const setValue = (updater: Updater<T>) =>
    useViewStateStore.setState((state) => ({
      views: { ...state.views, [key]: applyUpdater(updater, read(state)) },
    }))

  return [value, setValue] as const
}

/** Records the page's current search params for `usePageSearches`. */
export function useRememberPageSearch(path: string, search: PageSearch) {
  useEffect(() => {
    useViewStateStore.setState((state) => ({
      pageSearch: { ...state.pageSearch, [path]: search },
    }))
  }, [path, search])
}

export const usePageSearches = () => useViewStateStore((state) => state.pageSearch)

/** Call whenever the signed-in user changes, so nobody inherits someone else's filters. */
export function clearRememberedViews() {
  useViewStateStore.setState(EMPTY)
}
