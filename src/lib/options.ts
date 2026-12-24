type Option = { value: string; label: string }

/** Keeps a record's own choice on offer in its edit form, even after it was retired. */
export const withCurrent = (
  options: Option[],
  current: { id: string; name: string } | null | undefined,
): Option[] =>
  !current || options.some(({ value }) => value === current.id)
    ? options
    : [{ value: current.id, label: current.name }, ...options]
