import { mutationOptions, type QueryClient } from '@tanstack/react-query'
import { mockDelay } from '@/lib/mock'
import { dispatchKeys } from './dispatch.queries'
import { addSampleDispatch } from './mock-data'
import type { CreateSeedDispatchBody, SeedDispatchLine } from './types'

type CreateDispatchVariables = {
  body: CreateSeedDispatchBody
  /** The same lines with their names, only needed while the list is sample data. */
  lines: SeedDispatchLine[]
}

/** Adds to the in-memory sample list until the API exists. */
export const createDispatchMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...dispatchKeys.all, 'create'],
    mutationFn: ({ body, lines }: CreateDispatchVariables) =>
      mockDelay(null).then(() => addSampleDispatch(body, lines)),
    meta: {
      successMessage: 'Dispatch added to the sample list. It is not saved to the database yet.',
      suppressErrorToast: true,
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: dispatchKeys.all }),
  })
