import { createFileRoute } from '@tanstack/react-router'
import { requireArea } from '@/lib/route-guards'

export const Route = createFileRoute('/_app/seed-supply')({
  beforeLoad: ({ context }) => requireArea(context.session, 'seed-supply'),
  staticData: { title: 'Seed supply' },
})
