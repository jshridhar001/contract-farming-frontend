import { useId, useRef, useState } from 'react'
import { FileText, MapPin, Upload, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { cn } from '@/lib/utils'
import { getFieldSurvey } from '../lib/field-survey'
import { LazyFieldMap } from './lazy-field-map'

const MAX_LABEL = 'KML or KMZ · up to 2 MB'

type FileMeta = { name: string; size: number }

type FieldBoundaryUploadProps = {
  value: string
  fieldName: string
  acres: string
  disabled?: boolean
  onChange: (geoLocation: string, surveyedAcres: string | null) => void
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function FieldBoundaryUpload({
  value,
  fieldName,
  acres,
  disabled = false,
  onChange,
}: FieldBoundaryUploadProps) {
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [fileMeta, setFileMeta] = useState<FileMeta | null>(null)
  const [parseError, setParseError] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [isDragging, setIsDragging] = useState(false)

  const survey = value.trim() ? getFieldSurvey(value) : null
  const typedAcres = Number(acres)
  const acresDiffer =
    survey !== null && Number.isFinite(typedAcres) && typedAcres > 0 && typedAcres !== survey.acres

  async function handleFile(file: File | undefined) {
    if (!file || disabled) return
    setIsProcessing(true)
    setParseError(null)
    try {
      const { parseBoundaryFile, geoLocationFromCollection } = await import('../lib/parse-kml')
      const parsed = await parseBoundaryFile(file)
      if (!parsed.success) {
        setFileMeta({ name: file.name, size: file.size })
        setParseError(parsed.error)
        onChange('', null)
        return
      }
      const geoLocation = geoLocationFromCollection(parsed.value)
      const nextSurvey = getFieldSurvey(geoLocation)
      if (!nextSurvey || nextSurvey.acres <= 0) {
        setFileMeta({ name: file.name, size: file.size })
        setParseError('The plot boundary is too small to measure in acres.')
        onChange('', null)
        return
      }
      setFileMeta({ name: file.name, size: file.size })
      onChange(geoLocation, nextSurvey.acres.toFixed(2))
    } finally {
      setIsProcessing(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  function clearBoundary() {
    setFileMeta(null)
    setParseError(null)
    onChange('', null)
    if (inputRef.current) inputRef.current.value = ''
  }

  const savedLabel = survey && !fileMeta ? 'Saved plot boundary' : null

  return (
    <Field data-invalid={Boolean(parseError)}>
      <FieldLabel htmlFor={inputId}>Plot boundary (optional)</FieldLabel>
      <FieldDescription>
        Upload a KML or KMZ file to map the plot. Surveyed acres fill in automatically.
      </FieldDescription>

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept=".kml,.kmz,application/vnd.google-earth.kml+xml,application/vnd.google-earth.kmz"
        className="sr-only"
        disabled={disabled || isProcessing}
        onChange={(event) => {
          void handleFile(event.target.files?.[0])
        }}
      />

      <div
        className={cn(
          'rounded-xl border border-dashed bg-background p-3',
          isDragging && 'border-primary bg-primary/5',
          parseError && 'border-destructive',
        )}
        onDragEnter={(event) => {
          event.preventDefault()
          if (!disabled) setIsDragging(true)
        }}
        onDragOver={(event) => {
          event.preventDefault()
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault()
          setIsDragging(false)
          void handleFile(event.dataTransfer.files[0])
        }}
      >
        <div className="flex items-start gap-3">
          <div className="mt-0.5 text-muted-foreground">
            {fileMeta || survey ? <FileText className="size-4" /> : <MapPin className="size-4" />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">
              {isProcessing
                ? 'Reading boundary…'
                : (fileMeta?.name ?? savedLabel ?? 'Drop a KML or KMZ file')}
            </p>
            <p className={cn('text-xs', parseError ? 'text-destructive' : 'text-muted-foreground')}>
              {parseError
                ? parseError
                : fileMeta
                  ? `${fileMeta.name.toLowerCase().endsWith('.kmz') ? 'KMZ' : 'KML'} · ${formatBytes(fileMeta.size)}`
                  : savedLabel
                    ? 'Replace the file to remap this plot'
                    : MAX_LABEL}
            </p>
          </div>
          {fileMeta || survey || parseError ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Remove plot boundary"
              disabled={disabled || isProcessing}
              onClick={clearBoundary}
            >
              <X />
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled || isProcessing}
              onClick={() => inputRef.current?.click()}
            >
              <Upload data-icon="inline-start" />
              Choose file
            </Button>
          )}
        </div>
        {(fileMeta || survey || parseError) && (
          <button
            type="button"
            className="mt-2 text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            disabled={disabled || isProcessing}
            onClick={() => inputRef.current?.click()}
          >
            Choose a different file
          </button>
        )}
      </div>

      {parseError ? <FieldError errors={[{ message: parseError }]} /> : null}

      {survey ? (
        <div className="mt-3 flex flex-col gap-2">
          <p className="text-sm">
            Surveyed {survey.acresLabel}
            <span className="text-muted-foreground"> · {survey.hectaresLabel}</span>
          </p>
          {acresDiffer ? (
            <p className="text-xs text-muted-foreground">
              Registered acres are {typedAcres.toFixed(2)}; the boundary surveys {survey.acres.toFixed(2)}.
            </p>
          ) : null}
          <LazyFieldMap
            polygons={survey.polygons}
            className="h-48 w-full"
            label={`Plot preview of ${fieldName.trim() || 'field'}`}
          />
        </div>
      ) : null}
    </Field>
  )
}
