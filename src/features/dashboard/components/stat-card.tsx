import { IconArrowDownRight, IconArrowUpRight } from '@tabler/icons-react'
import { cn } from '@/lib/utils'

interface StatCardProps {
  title: string
  value: string
  change: number
  caption: string
  icon: React.ElementType
}

export function StatCard({
  title,
  value,
  change,
  caption,
  icon: Icon,
}: StatCardProps) {
  const up = change >= 0
  return (
    <div className='bg-card text-card-foreground group min-w-0 rounded-2xl border p-4 transition-shadow sm:p-5 hover:shadow-md'>
      <div className='flex items-center justify-between'>
        <p className='text-muted-foreground truncate text-sm font-medium'>{title}</p>
        <span className='bg-muted text-foreground group-hover:bg-accent group-hover:text-accent-foreground flex size-8 shrink-0 items-center justify-center rounded-full transition-colors sm:size-9'>
          <Icon className='size-[18px]' aria-hidden />
        </span>
      </div>
      <p className='mt-3 text-2xl font-semibold tracking-tight tabular-nums sm:mt-4 sm:text-[34px]'>
        {value}
      </p>
      <div className='mt-3 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs'>
        <span
          className={cn(
            'inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-medium',
            up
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
        <span className='text-muted-foreground truncate'>{caption}</span>
      </div>
    </div>
  )
}
