import { useState } from 'react'
import { cn } from '@/lib/utils'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { customerSegments } from '../data/dashboard-data'
import { SectionCard } from './section-card'

type Channel = keyof typeof customerSegments

const CX = 100
const CY = 100
const R = 78
const STROKE = 16
const START = -125 // degrees clockwise from 12 o'clock
const SWEEP = 250
const GAP = 16 // > round-cap overlap so segments stay visibly separated

const point = (deg: number) => {
  const rad = (deg * Math.PI) / 180
  return [CX + R * Math.sin(rad), CY - R * Math.cos(rad)]
}

const arc = (from: number, to: number) => {
  const [x1, y1] = point(from)
  const [x2, y2] = point(to)
  const large = to - from > 180 ? 1 : 0
  return `M${x1} ${y1} A${R} ${R} 0 ${large} 1 ${x2} ${y2}`
}

const compact = (n: number) =>
  n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k` : `${n}`

export function CustomerOverview() {
  const [channel, setChannel] = useState<Channel>('all')
  const [hover, setHover] = useState<string | null>(null)
  const segments = customerSegments[channel]
  const total = segments.reduce((s, x) => s + x.value, 0)
  const usable = SWEEP - GAP * (segments.length - 1)

  let cursor = START
  const arcs = segments.map((s) => {
    const len = (s.value / total) * usable
    const d = arc(cursor, cursor + len)
    cursor += len + GAP
    return { ...s, d }
  })

  const focused = segments.find((s) => s.key === hover)

  return (
    <SectionCard
      title='Customer Overview'
      action={
        <Select value={channel} onValueChange={(v) => setChannel(v as Channel)}>
          <SelectTrigger
            className='h-9 w-[100px] rounded-lg'
            aria-label='Channel'
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent align='end'>
            <SelectItem value='all'>All</SelectItem>
            <SelectItem value='web'>Web</SelectItem>
            <SelectItem value='mobile'>Mobile</SelectItem>
          </SelectContent>
        </Select>
      }
      contentClassName='flex flex-col items-center justify-center gap-8'
    >
      <div className='relative mx-auto w-full max-w-[280px] pt-2'>
        <svg
          viewBox='0 0 200 175'
          className='w-full'
          role='img'
          aria-label={`Customers by type: ${segments
            .map((s) => `${s.label} ${s.value}`)
            .join(', ')}`}
        >
          <path
            d={arc(START, START + SWEEP)}
            fill='none'
            stroke='var(--muted)'
            strokeWidth={STROKE}
            strokeLinecap='round'
          />
          {arcs.map((s) => (
            <path
              key={s.key}
              d={s.d}
              fill='none'
              stroke={s.color}
              strokeWidth={hover === s.key ? STROKE + 4 : STROKE}
              strokeLinecap='round'
              opacity={hover && hover !== s.key ? 0.35 : 1}
              className='cursor-pointer transition-all duration-200'
              onMouseEnter={() => setHover(s.key)}
              onMouseLeave={() => setHover(null)}
            />
          ))}
        </svg>
        <div className='pointer-events-none absolute inset-x-0 top-[38%] text-center'>
          <p className='text-4xl font-semibold tracking-tight tabular-nums'>
            {compact(focused ? focused.value : total)}
            {!focused && '+'}
          </p>
          <p className='text-muted-foreground mt-1 text-xs'>
            {focused
              ? `${focused.label} · ${Math.round((focused.value / total) * 100)}%`
              : 'Total customers'}
          </p>
        </div>
      </div>

      <ul className='grid w-full grid-cols-3 gap-2'>
        {segments.map((s) => (
          <li key={s.key}>
            <button
              type='button'
              onMouseEnter={() => setHover(s.key)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(s.key)}
              onBlur={() => setHover(null)}
              className={cn(
                'w-full rounded-xl border px-2 py-2.5 text-center transition-colors',
                hover === s.key ? 'bg-muted' : 'hover:bg-muted/60'
              )}
            >
              <span className='text-muted-foreground flex items-center justify-center gap-1.5 text-xs'>
                <span
                  className='size-2 rounded-full'
                  style={{ background: s.color }}
                  aria-hidden
                />
                {s.label}
              </span>
              <span className='mt-1 block text-sm font-semibold tabular-nums'>
                {compact(s.value)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </SectionCard>
  )
}
