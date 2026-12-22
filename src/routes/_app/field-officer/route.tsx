import { createFileRoute } from '@tanstack/react-router'
import { requireArea } from '@/lib/route-guards'

export const Route = createFileRoute('/_app/field-officer')({
  beforeLoad: ({ context }) => requireArea(context.session, 'field-officer'),
  staticData: { title: 'Field officer' },
})
