import { cn } from '@/lib/utils'

type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral'

const toneClass: Record<Tone, string> = {
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/12 text-warning',
  danger: 'bg-destructive/10 text-destructive',
  info: 'bg-primary/10 text-primary',
  neutral: 'bg-muted text-muted-foreground',
}

const byTone: Record<Tone, string[]> = {
  success: [
    'Active',
    'Delivered',
    'Paid',
    'In Stock',
    'Completed',
    'Received',
    'Verified',
    'Published',
    'Enabled',
    'Connected',
    'Success',
    'Refunded',
    'Recovered',
    'Subscribed',
    'Visible',
    'Approved',
    'Credited',
    'Passed – Restock',
    'Sent',
    'Live',
  ],
  info: [
    'Shipped',
    'Processing',
    'Confirmed',
    'Ready to Ship',
    'In Transit',
    'Picked Up',
    'Out for Delivery',
    'Ordered',
    'Scheduled',
    'Sending',
    'Inspecting',
    'In progress',
    'Reminder sent',
    'Exchange',
    'Sandbox',
    'Manual',
    'API',
  ],
  warning: [
    'Pending',
    'Unpaid',
    'Low Stock',
    'Partial',
    'Partially Received',
    'Draft',
    'Requested',
    'Pending Verification',
    'Awaiting Collection',
    'Pickup Pending',
    'Pending Approval',
    'Maintenance',
    'Paused',
    'Invited',
    'Open',
    'Completed with errors',
    'Not started',
  ],
  danger: [
    'Cancelled',
    'Out of Stock',
    'Failed',
    'Returned',
    'Rejected',
    'Blocked',
    'Suspended',
    'Expired',
    'Failed – Damaged',
    'Voided',
    'Not connected',
  ],
  neutral: [],
}

const statusTone = new Map<string, Tone>(
  (Object.entries(byTone) as [Tone, string[]][]).flatMap(([tone, list]) =>
    list.map((s) => [s, tone] as const)
  )
)

/** Status pill — always dot + text, so state is never conveyed by color alone. */
export function StatusBadge({
  status,
  className,
}: {
  status: string
  className?: string
}) {
  const tone = statusTone.get(status) ?? 'neutral'
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap',
        toneClass[tone],
        className
      )}
    >
      <span className='size-1.5 shrink-0 rounded-full bg-current' aria-hidden />
      {status}
    </span>
  )
}
