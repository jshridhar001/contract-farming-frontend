import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/_app/settlements/')({
  beforeLoad: () => {
    throw redirect({ to: '/settlements/dashboard' })
  },
})
