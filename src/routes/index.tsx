import { createFileRoute, redirect } from '@tanstack/react-router'
import { sessionQueryOptions } from '@/features/auth/api/auth.queries'

export const Route = createFileRoute('/')({
  beforeLoad: async ({ context }) => {
    const session = await context.queryClient.query(sessionQueryOptions())
    throw redirect({ to: session ? '/dashboard' : '/login' })
  },
})
