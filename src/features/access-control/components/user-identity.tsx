import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { getInitials } from '@/lib/format'
import { cn } from '@/lib/utils'

type UserIdentityProps = {
  name: string
  email: string
  image?: string | null
  size?: 'default' | 'lg'
  className?: string
}

export function UserIdentity({ name, email, image, size = 'default', className }: UserIdentityProps) {
  return (
    <div className={cn('flex min-w-0 items-center gap-3 font-sans', className)}>
      <Avatar size={size}>
        {image && <AvatarImage src={image} alt="" />}
        <AvatarFallback>{getInitials(name)}</AvatarFallback>
      </Avatar>
      <div className="flex min-w-0 flex-col">
        <span className={cn('truncate font-medium', size === 'lg' && 'text-base')}>{name}</span>
        <span className="truncate text-xs text-muted-foreground">{email}</span>
      </div>
    </div>
  )
}
