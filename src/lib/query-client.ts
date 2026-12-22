import { MutationCache, QueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: {
      /** Shown as a success toast when the mutation resolves. */
      successMessage?: string
      /** Toast title on failure; the error message becomes the description. */
      errorMessage?: string
      /** Set when the UI already shows the error inline. */
      suppressErrorToast?: boolean
    }
  }
}

export const queryClient = new QueryClient({
  mutationCache: new MutationCache({
    onSuccess: (_data, _variables, _onMutateResult, mutation) => {
      const message = mutation.meta?.successMessage
      if (message) toast.success(message)
    },
    onError: (error, _variables, _onMutateResult, mutation) => {
      if (mutation.meta?.suppressErrorToast) return
      toast.error(mutation.meta?.errorMessage ?? 'Something went wrong', {
        description: error.message,
      })
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})
