import { createFileRoute, redirect } from '@tanstack/react-router'
import { AREA_HOME, getAreaForRole } from '@/config/roles'

export const Route = createFileRoute('/_app/dashboard')({
  beforeLoad: ({ context }) => {
    throw redirect({ to: AREA_HOME[getAreaForRole(context.session.role)] })
  },
})
