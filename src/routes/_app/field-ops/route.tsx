import { createFileRoute } from '@tanstack/react-router'
import { requireArea } from '@/lib/route-guards'

export const Route = createFileRoute('/_app/field-ops')({
  beforeLoad: ({ context }) => requireArea(context.session, 'field-ops'),
  staticData: { title: 'Field operations' },
})
