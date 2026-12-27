import { ImagePlus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

type SprayPhotosProps = {
  id: string
  urls: string[]
  required?: boolean
  error?: string
  onChange: (urls: string[]) => void
}

/** Local image previews for this UI-only pass. Files are not uploaded. */
export function SprayPhotos({ id, urls, required = false, error, onChange }: SprayPhotosProps) {
  const addFiles = (files: FileList | null) => {
    if (!files) return
    const next = [...urls]
    for (const file of files) {
      if (!file.type.startsWith('image/')) continue
      next.push(URL.createObjectURL(file))
    }
    onChange(next)
  }

  const removeAt = (index: number) => {
    const url = urls[index]
    if (url?.startsWith('blob:')) URL.revokeObjectURL(url)
    onChange(urls.filter((_, current) => current !== index))
  }

  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>{required ? 'Photo (must)' : 'Photos'}</FieldLabel>
      <Input
        id={id}
        type="file"
        accept="image/*"
        multiple
        aria-invalid={Boolean(error)}
        onChange={(event) => {
          addFiles(event.target.files)
          event.target.value = ''
        }}
      />
      <FieldDescription>Photos stay on this device in this preview.</FieldDescription>
      {error && <FieldError>{error}</FieldError>}
      {urls.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {urls.map((url, index) => (
            <div key={url} className="relative">
              <img src={url} alt="" className="aspect-square rounded-lg object-cover" />
              <Button
                type="button"
                variant="secondary"
                size="icon-xs"
                className="absolute top-1 right-1"
                aria-label="Remove photo"
                onClick={() => removeAt(index)}
              >
                <X />
              </Button>
            </div>
          ))}
        </div>
      )}
      {urls.length === 0 && (
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <ImagePlus className="size-3.5" aria-hidden />
          Add photo
        </p>
      )}
    </Field>
  )
}
