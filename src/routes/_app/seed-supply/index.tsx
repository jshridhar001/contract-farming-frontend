import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/_app/seed-supply/')({
  beforeLoad: () => {
    throw redirect({ to: '/seed-supply/dashboard' })
  },
})
