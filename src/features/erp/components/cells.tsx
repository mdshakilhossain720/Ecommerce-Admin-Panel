import { IconCheck, IconStarFilled, IconX } from '@tabler/icons-react'
import { date, initials, money, num } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { StatusBadge } from '@/components/status-badge'
import type { ColumnSpec, Row } from '../types'

/** Colored initial tile used as a product thumbnail placeholder. */
export function ProductThumb({
  name,
  hue = 260,
  className,
}: {
  name: string
  hue?: number
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex size-9 shrink-0 items-center justify-center rounded-lg text-xs font-semibold',
        className
      )}
      style={{
        background: `oklch(0.94 0.04 ${hue})`,
        color: `oklch(0.45 0.14 ${hue})`,
      }}
    >
      {initials(name)}
    </span>
  )
}

export function Cell({ spec, row }: { spec: ColumnSpec; row: Row }) {
  const value = row[spec.key]
  if (value === null || value === undefined || value === '')
    return <span className='text-muted-foreground'>—</span>

  switch (spec.type) {
    case 'strong':
      return (
        <span className='font-medium whitespace-nowrap'>{String(value)}</span>
      )
    case 'mono':
      return (
        <span className='font-mono text-xs whitespace-nowrap'>
          {String(value)}
        </span>
      )
    case 'money':
      return (
        <span className='font-medium whitespace-nowrap tabular-nums'>
          {money(Number(value))}
        </span>
      )
    case 'number':
      return <span className='tabular-nums'>{num(Number(value))}</span>
    case 'signed': {
      const n = Number(value)
      return (
        <span
          className={cn(
            'font-medium tabular-nums',
            n < 0 ? 'text-destructive' : 'text-success'
          )}
        >
          {n > 0 ? '+' : ''}
          {num(n)}
        </span>
      )
    }
    case 'percent':
      return <span className='tabular-nums'>{Number(value)}%</span>
    case 'date':
      return (
        <span className='text-muted-foreground whitespace-nowrap'>
          {date(String(value))}
        </span>
      )
    case 'datetime':
      return (
        <span className='text-muted-foreground whitespace-nowrap'>
          {date(String(value), true)}
        </span>
      )
    case 'status':
      return <StatusBadge status={String(value)} />
    case 'person':
      return (
        <div className='flex min-w-0 items-center gap-2.5'>
          <Avatar className='size-8'>
            <AvatarFallback className='bg-accent text-accent-foreground text-[11px] font-medium'>
              {initials(String(value))}
            </AvatarFallback>
          </Avatar>
          <div className='min-w-0'>
            <p className='truncate font-medium'>{String(value)}</p>
            {typeof row.email === 'string' && (
              <p className='text-muted-foreground truncate text-xs'>
                {row.email}
              </p>
            )}
          </div>
        </div>
      )
    case 'product':
      return (
        <div className='flex min-w-0 items-center gap-2.5'>
          <ProductThumb
            name={String(value)}
            hue={typeof row.hue === 'number' ? row.hue : undefined}
          />
          <div className='min-w-0'>
            <p className='max-w-[220px] truncate font-medium'>
              {String(value)}
            </p>
            {typeof row.sku === 'string' && (
              <p className='text-muted-foreground font-mono text-[11px]'>
                {row.sku}
              </p>
            )}
          </div>
        </div>
      )
    case 'progress': {
      const max = spec.maxKey ? Number(row[spec.maxKey]) : 100
      const pct = Math.min(100, (Number(value) / (max || 1)) * 100)
      return (
        <div className='flex min-w-[120px] items-center gap-2'>
          <div className='bg-muted h-1.5 flex-1 overflow-hidden rounded-full'>
            <div
              className={cn(
                'h-full rounded-full',
                pct > 90 ? 'bg-destructive' : 'bg-chart-1'
              )}
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className='text-muted-foreground w-9 text-right text-xs tabular-nums'>
            {Math.round(pct)}%
          </span>
        </div>
      )
    }
    case 'bool':
      return value ? (
        <IconCheck className='text-success size-4' aria-label='Yes' />
      ) : (
        <IconX className='text-muted-foreground size-4' aria-label='No' />
      )
    case 'rating':
      return (
        <span className='inline-flex items-center gap-1 tabular-nums'>
          <IconStarFilled className='size-3.5 text-amber-500' aria-hidden />
          {Number(value).toFixed(1)}
        </span>
      )
    case 'tags':
      return (
        <div className='flex flex-wrap gap-1'>
          {(value as string[]).map((t) => (
            <span
              key={t}
              className='bg-muted text-muted-foreground rounded-md px-1.5 py-0.5 text-[11px]'
            >
              {t}
            </span>
          ))}
        </div>
      )
    default:
      return <span className='whitespace-nowrap'>{String(value)}</span>
  }
}

/** Plain-text value for CSV export. */
export function cellText(spec: ColumnSpec, row: Row) {
  const v = row[spec.key]
  if (Array.isArray(v)) return v.join('; ')
  if (spec.type === 'date' || spec.type === 'datetime')
    return v ? date(String(v), spec.type === 'datetime') : ''
  return v ?? ''
}
