import { ImagePlus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

type IrrigationPhotosProps = {
  urls: string[]
  onChange: (urls: string[]) => void
}

/** Local image previews for this UI-only pass. Files are not uploaded. */
export function IrrigationPhotos({ urls, onChange }: IrrigationPhotosProps) {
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
    <Field>
      <FieldLabel htmlFor="irrigation-photos">Photos</FieldLabel>
      <Input
        id="irrigation-photos"
        type="file"
        accept="image/*"
        multiple
        onChange={(event) => {
          addFiles(event.target.files)
          event.target.value = ''
        }}
      />
      <FieldDescription>Optional. Photos stay on this device in this preview.</FieldDescription>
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
          No photos yet
        </p>
      )}
    </Field>
  )
}
