import type { CSSProperties } from 'react'
import { Toaster as Sonner, type ToasterProps } from 'sonner'
import { CircleCheckIcon, InfoIcon, Loader2Icon, OctagonXIcon, TriangleAlertIcon } from 'lucide-react'
import { useResolvedTheme } from '@/stores/theme-store'

const Toaster = ({ ...props }: ToasterProps) => {
  const theme = useResolvedTheme()

  return (
    <Sonner
      theme={theme}
      className="toaster group"
      position="top-right"
      offset={{ top: 64, right: 16 }}
      mobileOffset={{ top: 64, right: 16, left: 16 }}
      duration={4000}
      visibleToasts={3}
      closeButton
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={
        {
          '--normal-bg': 'var(--popover)',
          '--normal-text': 'var(--popover-foreground)',
          '--normal-border': 'var(--border)',
          '--border-radius': 'var(--radius-xl)',
        } as CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: 'cn-toast gap-3! px-4! py-3.5! font-sans shadow-lg!',
          title: 'font-heading text-sm font-medium',
          description: 'text-xs text-muted-foreground!',
          closeButton:
            'border-border! bg-popover! text-muted-foreground! hover:text-foreground!',
          actionButton: 'bg-primary! text-primary-foreground! font-medium!',
          cancelButton: 'bg-muted! text-muted-foreground!',
          success: '[&_[data-icon]]:text-success',
          error: '[&_[data-icon]]:text-destructive',
          warning: '[&_[data-icon]]:text-warning',
          info: '[&_[data-icon]]:text-info',
          loading: '[&_[data-icon]]:text-muted-foreground',
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
