import { createFileRoute } from '@tanstack/react-router'
import { requireArea } from '@/lib/route-guards'

export const Route = createFileRoute('/_app/admin')({
  beforeLoad: ({ context }) => requireArea(context.session, 'admin'),
  staticData: { title: 'Head office' },
})
