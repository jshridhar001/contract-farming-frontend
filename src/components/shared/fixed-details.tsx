/** Facts about a record that its edit form shows but cannot change. */
export function FixedDetails({
  items,
}: {
  items: ReadonlyArray<{ label: string; value: string; hint?: string }>
}) {
  return (
    <dl className="grid gap-4 sm:grid-cols-2">
      {items.map(({ label, value, hint }) => (
        <div key={label} className="flex min-w-0 flex-col gap-0.5 text-sm">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="font-medium wrap-break-word">{value}</dd>
          {hint && <dd className="text-xs text-muted-foreground">{hint}</dd>}
        </div>
      ))}
    </dl>
  )
}
