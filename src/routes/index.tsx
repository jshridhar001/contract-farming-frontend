import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  component: HomePage,
})

function HomePage() {
  return (
    <main className="flex flex-col gap-2 p-4 md:p-6">
      <h1 className="font-heading text-2xl font-semibold">Contract Farming</h1>
      <p className="text-sm text-muted-foreground">cf frontend</p>
    </main>
  )
}
