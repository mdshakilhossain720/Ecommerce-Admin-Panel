import { cn } from '@/lib/utils'

type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral'

const toneClass: Record<Tone, string> = {
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/12 text-warning',
  danger: 'bg-destructive/10 text-destructive',
  info: 'bg-primary/10 text-primary',
  neutral: 'bg-muted text-muted-foreground',
}

const statusTone: Record<string, Tone> = {
  Delivered: 'success',
  Paid: 'success',
  'In Stock': 'success',
  Shipped: 'info',
  Processing: 'info',
  Pending: 'warning',
  Unpaid: 'warning',
  'Low Stock': 'warning',
  Cancelled: 'danger',
  Refunded: 'neutral',
  'Out of Stock': 'danger',
}

/** Status pill — always dot + text, so state is never conveyed by color alone. */
export function StatusBadge({
  status,
  className,
}: {
  status: string
  className?: string
}) {
  const tone = statusTone[status] ?? 'neutral'
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap',
        toneClass[tone],
        className
      )}
    >
      <span className='size-1.5 rounded-full bg-current' aria-hidden />
      {status}
    </span>
  )
}
