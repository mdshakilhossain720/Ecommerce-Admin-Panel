import { IconArrowDownRight, IconArrowUpRight } from '@tabler/icons-react'
import { cn } from '@/lib/utils'

export interface StatCardProps {
  title: string
  value: string
  icon: React.ElementType
  /** % change vs previous period. Omit to hide the trend pill. */
  change?: number
  caption?: string
  /** For metrics where a rise is bad (e.g. pending orders, low stock). */
  invert?: boolean
  tone?: 'default' | 'warning' | 'danger' | 'success'
}

const toneIcon = {
  default:
    'bg-muted text-foreground group-hover:bg-accent group-hover:text-accent-foreground',
  warning: 'bg-warning/12 text-warning',
  danger: 'bg-destructive/10 text-destructive',
  success: 'bg-success/10 text-success',
}

export function StatCard({
  title,
  value,
  change,
  caption,
  icon: Icon,
  invert,
  tone = 'default',
}: StatCardProps) {
  const up = (change ?? 0) >= 0
  const good = invert ? !up : up
  return (
    <div className='bg-card text-card-foreground group min-w-0 rounded-2xl border p-4 transition-shadow hover:shadow-md sm:p-5'>
      <div className='flex items-center justify-between gap-2'>
        <p className='text-muted-foreground truncate text-sm font-medium'>
          {title}
        </p>
        <span
          className={cn(
            'flex size-8 shrink-0 items-center justify-center rounded-full transition-colors sm:size-9',
            toneIcon[tone]
          )}
        >
          <Icon className='size-[18px]' aria-hidden />
        </span>
      </div>
      <p className='mt-3 truncate text-2xl font-semibold tracking-tight tabular-nums sm:mt-4 sm:text-3xl'>
        {value}
      </p>
      {(change !== undefined || caption) && (
        <div className='mt-3 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs'>
          {change !== undefined && (
            <span
              className={cn(
                'inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-medium',
                good
                  ? 'bg-success/10 text-success'
                  : 'bg-destructive/10 text-destructive'
              )}
            >
              {up ? (
                <IconArrowUpRight className='size-3.5' aria-hidden />
              ) : (
                <IconArrowDownRight className='size-3.5' aria-hidden />
              )}
              {up ? '+' : ''}
              {change}%
            </span>
          )}
          {caption && (
            <span className='text-muted-foreground truncate'>{caption}</span>
          )}
        </div>
      )}
    </div>
  )
}
