import { createFileRoute } from '@tanstack/react-router'
import { requireArea } from '@/lib/route-guards'

export const Route = createFileRoute('/_app/settlements')({
  beforeLoad: ({ context }) => requireArea(context.session, 'settlements'),
  staticData: { title: 'Settlements' },
})
