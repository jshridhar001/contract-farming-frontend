import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/_app/field-ops/')({
  beforeLoad: () => {
    throw redirect({ to: '/field-ops/dashboard' })
  },
})
