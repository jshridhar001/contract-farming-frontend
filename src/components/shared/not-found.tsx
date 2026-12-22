import { Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'

export function NotFound() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-primary">404</p>
        <h2 className="font-heading text-lg font-semibold">Page not found</h2>
        <p className="text-sm text-muted-foreground">
          The page you are looking for does not exist or has been moved.
        </p>
      </div>
      <Button variant="outline" render={<Link to="/" />}>
        Back to home
      </Button>
    </div>
  )
}
