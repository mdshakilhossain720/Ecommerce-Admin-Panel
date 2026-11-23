import { useState } from 'react'
import { IconCheck, IconPackage, IconSearch } from '@tabler/icons-react'
import { date, money } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { SectionCard } from '@/components/section-card'
import { StatusBadge } from '@/components/status-badge'
import { shipments } from '../data/mock'

const steps = [
  'Pickup Pending',
  'Picked Up',
  'In Transit',
  'Out for Delivery',
  'Delivered',
] as const

export function ShipmentTracking() {
  const [query, setQuery] = useState(
    shipments.find((s) => s.status === 'In Transit')?.tracking ?? ''
  )
  const [active, setActive] = useState(query)
  const s = shipments.find(
    (x) =>
      x.tracking === active.trim().toUpperCase() ||
      x.order === active.trim().toUpperCase()
  )
  const reached = s ? steps.indexOf(s.status as (typeof steps)[number]) : -1
  const base = s ? Date.parse(s.date) : 0

  return (
    <div className='space-y-5'>
      <form
        className='bg-card flex flex-col gap-2 rounded-2xl border p-4 sm:flex-row sm:p-5'
        onSubmit={(e) => {
          e.preventDefault()
          setActive(query)
        }}
      >
        <div className='relative flex-1'>
          <IconSearch className='text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2' />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className='h-10 pl-9'
            placeholder='Tracking number or order ID'
            aria-label='Tracking number or order ID'
          />
        </div>
        <Button type='submit' className='h-10'>
          Track shipment
        </Button>
      </form>

      {!s ? (
        <div className='bg-card text-muted-foreground rounded-2xl border p-10 text-center'>
          <IconPackage className='mx-auto mb-2 size-8' />
          No shipment matches “{active}”. Try one like {shipments[0]?.tracking}.
        </div>
      ) : (
        <div className='grid gap-5 lg:grid-cols-3'>
          <SectionCard
            title={`${s.courier} · ${s.tracking}`}
            description={`Order ${s.order} · ${s.customer}, ${s.city}`}
            className='lg:col-span-2'
            action={<StatusBadge status={s.status} />}
          >
            {['Failed', 'Returned'].includes(s.status) ? (
              <p className='bg-destructive/10 text-destructive rounded-xl p-4 text-sm'>
                {s.status === 'Failed'
                  ? `Delivery failed after ${s.attempts} attempt(s): ${s.failReason}.`
                  : 'Parcel returned to sender and awaiting inspection.'}
              </p>
            ) : (
              <ol className='space-y-0'>
                {steps.map((st, i) => {
                  const done = i <= reached
                  return (
                    <li key={st} className='relative flex gap-4 pb-6 last:pb-0'>
                      {i < steps.length - 1 && (
                        <span
                          className={cn(
                            'absolute top-8 left-[15px] h-[calc(100%-2rem)] w-0.5',
                            i < reached ? 'bg-primary' : 'bg-border'
                          )}
                        />
                      )}
                      <span
                        className={cn(
                          'z-10 flex size-8 shrink-0 items-center justify-center rounded-full border-2',
                          done
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'bg-card text-muted-foreground'
                        )}
                      >
                        {done ? (
                          <IconCheck className='size-4' />
                        ) : (
                          <span className='text-xs'>{i + 1}</span>
                        )}
                      </span>
                      <div className='pt-1'>
                        <p
                          className={cn(
                            'text-sm',
                            done ? 'font-medium' : 'text-muted-foreground'
                          )}
                        >
                          {st}
                        </p>
                        {done && (
                          <p className='text-muted-foreground text-xs'>
                            {date(
                              new Date(base + i * 9 * 3600000).toISOString(),
                              true
                            )}{' '}
                            ·{' '}
                            {i === 2
                              ? `${s.courier} hub, Dhaka`
                              : i === 3
                                ? `Rider assigned, ${s.city}`
                                : s.courier}
                          </p>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ol>
            )}
          </SectionCard>
          <SectionCard title='Shipment'>
            <dl className='space-y-2.5 text-sm'>
              {[
                ['Courier', s.courier],
                ['Destination', s.city],
                ['Delivery charge', money(s.charge)],
                ['COD to collect', s.cod ? money(s.cod) : 'Prepaid'],
                ['Attempts', String(s.attempts)],
                ['Created', date(s.date)],
              ].map(([k, v]) => (
                <div key={k} className='flex justify-between gap-3'>
                  <dt className='text-muted-foreground'>{k}</dt>
                  <dd className='text-right font-medium'>{v}</dd>
                </div>
              ))}
            </dl>
          </SectionCard>
        </div>
      )}
    </div>
  )
}
