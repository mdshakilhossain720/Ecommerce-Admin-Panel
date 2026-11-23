import { useState } from 'react'
import { Link, useSearch } from '@tanstack/react-router'
import {
  IconCheck,
  IconCreditCard,
  IconFileInvoice,
  IconMail,
  IconMapPin,
  IconNote,
  IconPhone,
  IconPrinter,
  IconTruck,
} from '@tabler/icons-react'
import { toast } from 'sonner'
import { date, initials, money } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { SectionCard } from '@/components/section-card'
import { StatusBadge } from '@/components/status-badge'
import { ProductThumb } from '../components/cells'
import { orderStatuses, orders, type Order } from '../data/mock'

const flow = [
  'Pending',
  'Confirmed',
  'Processing',
  'Ready to Ship',
  'Shipped',
  'Delivered',
] as const

export function useOrder(): Order {
  const search = useSearch({ strict: false }) as { id?: string }
  return orders.find((o) => o.id === search.id) ?? orders[0]
}

function buildTimeline(o: Order, status: string) {
  const reached = flow.indexOf(status as (typeof flow)[number])
  const t = Date.parse(o.date)
  const events = flow.slice(0, Math.max(1, reached + 1)).map((s, i) => ({
    title: s === 'Pending' ? 'Order placed' : s,
    body:
      s === 'Pending'
        ? `Placed via ${o.channel} · ${o.method}`
        : s === 'Confirmed'
          ? 'Confirmed by Nusrat Jahan'
          : s === 'Processing'
            ? 'Picking started at Dhaka Central'
            : s === 'Ready to Ship'
              ? 'Packed · 1 parcel, 0.8 kg'
              : s === 'Shipped'
                ? `Handed to ${o.courier ?? 'Pathao'} · ${o.tracking ?? 'TRK—'}`
                : 'Delivered to customer',
    at: new Date(t + i * 1.25 * 3600000).toISOString(),
  }))
  if (status === 'Cancelled')
    events.push({
      title: 'Cancelled',
      body: 'Cancelled by customer request',
      at: new Date(t + 3600000).toISOString(),
    })
  if (status === 'Returned')
    events.push({
      title: 'Returned',
      body: 'Return received and inspected',
      at: new Date(t + 6 * 86400000).toISOString(),
    })
  return events.reverse()
}

export function OrderDetails() {
  const o = useOrder()
  const [status, setStatus] = useState<string>(o.status)
  const [pending, setPending] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const [notes, setNotes] = useState([
    {
      by: 'Nusrat Jahan',
      at: o.date,
      text: 'Customer asked for delivery after 5pm.',
      internal: true,
    },
  ])
  const timeline = buildTimeline(o, status)

  return (
    <div className='space-y-5'>
      <div className='bg-card flex flex-wrap items-center gap-3 rounded-2xl border p-4 sm:p-5'>
        <div className='mr-auto space-y-1'>
          <div className='flex flex-wrap items-center gap-2'>
            <h2 className='text-lg font-semibold'>{o.id}</h2>
            <StatusBadge status={status} />
            <StatusBadge status={o.paymentStatus} />
          </div>
          <p className='text-muted-foreground text-sm'>
            Placed {date(o.date, true)} · {o.channel}
          </p>
        </div>
        <Select
          value={status}
          onValueChange={(v) => v !== status && setPending(v)}
        >
          <SelectTrigger className='w-44' aria-label='Update order status'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {orderStatuses.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button variant='outline' asChild>
          <Link to={'/orders/invoice' as '/'} search={{ id: o.id } as never}>
            <IconFileInvoice /> Invoice
          </Link>
        </Button>
        <Button variant='outline' onClick={() => window.print()}>
          <IconPrinter /> Print
        </Button>
      </div>

      {/* Progress */}
      <div className='bg-card overflow-x-auto rounded-2xl border p-4 sm:p-5'>
        <ol className='flex min-w-[560px] items-center'>
          {flow.map((s, i) => {
            const idx = flow.indexOf(status as (typeof flow)[number])
            const done = idx >= i
            return (
              <li key={s} className='flex flex-1 items-center last:flex-none'>
                <div className='flex flex-col items-center gap-1.5'>
                  <span
                    className={cn(
                      'flex size-8 items-center justify-center rounded-full border-2 text-xs font-semibold',
                      done
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'text-muted-foreground'
                    )}
                  >
                    {done ? <IconCheck className='size-4' /> : i + 1}
                  </span>
                  <span
                    className={cn(
                      'text-xs whitespace-nowrap',
                      done ? 'font-medium' : 'text-muted-foreground'
                    )}
                  >
                    {s}
                  </span>
                </div>
                {i < flow.length - 1 && (
                  <span
                    className={cn(
                      'mx-2 mb-5 h-0.5 flex-1 rounded',
                      idx > i ? 'bg-primary' : 'bg-border'
                    )}
                  />
                )}
              </li>
            )
          })}
        </ol>
      </div>

      <div className='grid gap-5 lg:grid-cols-3'>
        <div className='space-y-5 lg:col-span-2'>
          <SectionCard title='Items' contentClassName='px-0 sm:px-0'>
            <ul className='divide-y'>
              {o.lines.map((l) => (
                <li
                  key={l.productId}
                  className='flex items-center gap-3 px-5 py-3 sm:px-6'
                >
                  <ProductThumb name={l.name} hue={l.hue} className='size-11' />
                  <div className='min-w-0 flex-1'>
                    <p className='truncate font-medium'>{l.name}</p>
                    <p className='text-muted-foreground text-xs'>
                      {l.variant} · <span className='font-mono'>{l.sku}</span>
                    </p>
                  </div>
                  <p className='text-muted-foreground text-sm tabular-nums'>
                    {l.qty} × {money(l.price)}
                  </p>
                  <p className='w-24 text-right font-medium tabular-nums'>
                    {money(l.total)}
                  </p>
                </li>
              ))}
            </ul>
            <dl className='mt-2 space-y-2 border-t px-5 pt-4 text-sm sm:px-6'>
              {[
                ['Subtotal', o.subtotal],
                ['Discount', -o.discount],
                ['Shipping', o.shipping],
                ['Tax (5%)', o.tax],
              ].map(([k, v]) => (
                <div key={k as string} className='flex justify-between'>
                  <dt className='text-muted-foreground'>{k}</dt>
                  <dd className='tabular-nums'>{money(v as number)}</dd>
                </div>
              ))}
              <div className='flex justify-between border-t pt-2 text-base font-semibold'>
                <dt>Grand total</dt>
                <dd className='tabular-nums'>{money(o.total)}</dd>
              </div>
            </dl>
          </SectionCard>

          <SectionCard title='Activity timeline'>
            <ol className='relative space-y-5 border-l pl-5'>
              {timeline.map((e, i) => (
                <li key={e.title + i} className='relative'>
                  <span
                    className={cn(
                      'ring-card absolute top-1 -left-[25px] size-2.5 rounded-full ring-4',
                      i === 0 ? 'bg-primary' : 'bg-muted-foreground/40'
                    )}
                  />
                  <p className='text-sm font-medium'>{e.title}</p>
                  <p className='text-muted-foreground text-xs'>{e.body}</p>
                  <p className='text-muted-foreground text-[11px]'>
                    {date(e.at, true)}
                  </p>
                </li>
              ))}
            </ol>
          </SectionCard>
        </div>

        <div className='space-y-5'>
          <SectionCard title='Customer'>
            <div className='flex items-center gap-3'>
              <Avatar className='size-10'>
                <AvatarFallback className='bg-accent text-accent-foreground'>
                  {initials(o.customer)}
                </AvatarFallback>
              </Avatar>
              <div className='min-w-0'>
                <Link
                  to={'/customers/details' as '/'}
                  search={{ id: o.customerId } as never}
                  className='hover:text-primary truncate font-medium'
                >
                  {o.customer}
                </Link>
                <p className='text-muted-foreground text-xs'>
                  {orders.filter((x) => x.customerId === o.customerId).length}{' '}
                  orders
                </p>
              </div>
            </div>
            <ul className='mt-4 space-y-2 text-sm'>
              <li className='flex items-center gap-2'>
                <IconMail className='text-muted-foreground size-4' />{' '}
                <span className='truncate'>{o.email}</span>
              </li>
              <li className='flex items-center gap-2'>
                <IconPhone className='text-muted-foreground size-4' /> {o.phone}
              </li>
            </ul>
          </SectionCard>

          <SectionCard title='Addresses'>
            <div className='space-y-4 text-sm'>
              <div>
                <p className='mb-1 flex items-center gap-1.5 font-medium'>
                  <IconMapPin className='size-4' /> Shipping
                </p>
                <p className='text-muted-foreground'>
                  {o.customer}
                  <br />
                  House 12, Road 5, Block C<br />
                  {o.city}, Bangladesh
                </p>
              </div>
              <div>
                <p className='mb-1 flex items-center gap-1.5 font-medium'>
                  <IconMapPin className='size-4' /> Billing
                </p>
                <p className='text-muted-foreground'>
                  Same as shipping address
                </p>
              </div>
            </div>
          </SectionCard>

          <SectionCard title='Payment & shipping'>
            <dl className='space-y-2.5 text-sm'>
              <div className='flex justify-between gap-2'>
                <dt className='text-muted-foreground flex items-center gap-1.5'>
                  <IconCreditCard className='size-4' /> Method
                </dt>
                <dd>{o.method}</dd>
              </div>
              <div className='flex justify-between gap-2'>
                <dt className='text-muted-foreground'>Payment</dt>
                <dd>
                  <StatusBadge status={o.paymentStatus} />
                </dd>
              </div>
              <div className='flex justify-between gap-2'>
                <dt className='text-muted-foreground flex items-center gap-1.5'>
                  <IconTruck className='size-4' /> Courier
                </dt>
                <dd>{o.courier ?? 'Not assigned'}</dd>
              </div>
              <div className='flex justify-between gap-2'>
                <dt className='text-muted-foreground'>Tracking</dt>
                <dd className='font-mono text-xs'>{o.tracking ?? '—'}</dd>
              </div>
            </dl>
            {o.paymentStatus !== 'Paid' && o.method !== 'Cash on Delivery' && (
              <p className='bg-warning/12 text-warning mt-3 rounded-lg px-3 py-2 text-xs'>
                Awaiting gateway confirmation. Payment can only be marked paid
                after verification.
              </p>
            )}
          </SectionCard>

          <SectionCard title='Admin notes'>
            <ul className='space-y-3'>
              {notes.map((n, i) => (
                <li key={i} className='bg-muted/60 rounded-xl p-3 text-sm'>
                  <p>{n.text}</p>
                  <p className='text-muted-foreground mt-1 text-[11px]'>
                    {n.by} · {date(n.at, true)} · Internal
                  </p>
                </li>
              ))}
            </ul>
            <form
              className='mt-3 space-y-2'
              onSubmit={(e) => {
                e.preventDefault()
                if (!note.trim()) return
                setNotes((all) => [
                  ...all,
                  {
                    by: 'Ayesha Rahman',
                    at: new Date().toISOString(),
                    text: note.trim(),
                    internal: true,
                  },
                ])
                setNote('')
                toast.success('Note added')
              }}
            >
              <Textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder='Add an internal note…'
                aria-label='New note'
              />
              <Button
                size='sm'
                type='submit'
                variant='outline'
                className='w-full'
              >
                <IconNote /> Add note
              </Button>
            </form>
          </SectionCard>
        </div>
      </div>

      <ConfirmDialog
        open={!!pending}
        onOpenChange={(v) => !v && setPending(null)}
        title={`Change status to “${pending}”?`}
        desc={
          pending === 'Cancelled'
            ? 'Reserved stock will be released back to inventory. The customer will be notified.'
            : 'The customer will be notified by SMS and email.'
        }
        destructive={pending === 'Cancelled'}
        confirmText='Update status'
        handleConfirm={() => {
          setStatus(pending!)
          toast.success(`${o.id} → ${pending}`)
          setPending(null)
        }}
      />
    </div>
  )
}
