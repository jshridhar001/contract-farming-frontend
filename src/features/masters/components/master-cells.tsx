export function PrimaryCell({ children }: { children: string }) {
  return <span className="font-sans font-medium">{children}</span>
}

/** A place name with its parent (e.g. district over state) underneath. */
export function PlaceCell({ name, parent }: { name: string | null | undefined; parent?: string }) {
  if (!name) return <span className="text-muted-foreground">—</span>
  return (
    <div className="flex flex-col font-sans">
      <span>{name}</span>
      {parent && <span className="text-xs text-muted-foreground">{parent}</span>}
    </div>
  )
}
