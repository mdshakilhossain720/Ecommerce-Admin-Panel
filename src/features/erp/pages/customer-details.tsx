import { useState } from 'react'
import { useSearch } from '@tanstack/react-router'
import {
  IconCalendar,
  IconCurrencyTaka,
  IconMail,
  IconMapPin,
  IconPhone,
  IconShoppingCart,
  IconStar,
} from '@tabler/icons-react'
import { toast } from 'sonner'
import { date, initials, money, num } from '@/lib/format'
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
import { SectionCard } from '@/components/section-card'
import { StatCard } from '@/components/stat-card'
import { StatusBadge } from '@/components/status-badge'
import { MiniTable } from '../components/generic-pages'
import {
  addresses,
  customerGroups,
  customers,
  orders,
  reviews,
} from '../data/mock'
import { c, money as moneyCol, rows } from '../registry/helpers'

export function CustomerDetails() {
  const search = useSearch({ strict: false }) as { id?: string }
  const cu =
    customers.find((x) => x.id === search.id) ??
    customers.find((x) => x.orders > 10)!
  const theirOrders = orders.filter((o) => o.customerId === cu.id)
  const shown = theirOrders.length ? theirOrders : orders.slice(0, 4)
  const theirAddresses = addresses.filter((a) => a.customer === cu.name)
  const [group, setGroup] = useState(cu.group)
  const [status, setStatus] = useState(cu.status)
  const [note, setNote] = useState('Prefers bKash. Usually orders on Fridays.')

  return (
    <div className='space-y-5'>
      <div className='bg-card flex flex-wrap items-center gap-4 rounded-2xl border p-5'>
        <Avatar className='size-14'>
          <AvatarFallback className='bg-accent text-accent-foreground text-lg'>
            {initials(cu.name)}
          </AvatarFallback>
        </Avatar>
        <div className='mr-auto min-w-0'>
          <div className='flex flex-wrap items-center gap-2'>
            <h2 className='text-xl font-semibold'>{cu.name}</h2>
            <StatusBadge status={status} />
          </div>
          <div className='text-muted-foreground mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm'>
            <span className='flex items-center gap-1.5'>
              <IconMail className='size-4' />
              {cu.email}
            </span>
            <span className='flex items-center gap-1.5'>
              <IconPhone className='size-4' />
              {cu.phone}
            </span>
            <span className='flex items-center gap-1.5'>
              <IconCalendar className='size-4' />
              Joined {date(cu.joined)}
            </span>
          </div>
        </div>
        <Select
          value={group}
          onValueChange={(v) => {
            setGroup(v)
            toast.success(`Moved to ${v} group`)
          }}
        >
          <SelectTrigger className='w-36' aria-label='Customer group'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {customerGroups.map((g) => (
              <SelectItem key={g.id} value={g.name}>
                {g.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant={status === 'Blocked' ? 'outline' : 'destructive'}
          onClick={() => {
            const next = status === 'Blocked' ? 'Active' : 'Blocked'
            setStatus(next)
            toast.success(
              `Customer ${next === 'Blocked' ? 'blocked' : 'unblocked'}`
            )
          }}
        >
          {status === 'Blocked' ? 'Unblock' : 'Block customer'}
        </Button>
      </div>

      <div className='grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4'>
        <StatCard
          title='Total spent'
          value={money(cu.spent)}
          icon={IconCurrencyTaka}
        />
        <StatCard
          title='Orders'
          value={num(cu.orders)}
          icon={IconShoppingCart}
        />
        <StatCard
          title='Avg. order value'
          value={money(cu.orders ? Math.round(cu.spent / cu.orders) : 0)}
          icon={IconCurrencyTaka}
        />
        <StatCard
          title='Reviews'
          value={num(reviews.filter((r) => r.customer === cu.name).length)}
          icon={IconStar}
        />
      </div>

      <div className='grid gap-5 lg:grid-cols-3'>
        <div className='lg:col-span-2'>
          <MiniTable
            spec={{
              title: 'Order history',
              href: '/customers/orders',
              rows: rows(shown),
              columns: [
                c('id', 'Order', 'strong'),
                c('date', 'Date', 'date'),
                c('items', 'Items', 'number', {
                  align: 'right',
                  hideOnMobile: true,
                }),
                c('method', 'Payment', 'text', { hideOnMobile: true }),
                moneyCol('total', 'Total'),
                c('status', 'Status', 'status'),
              ],
            }}
          />
        </div>
        <div className='space-y-5'>
          <SectionCard title='Addresses'>
            <ul className='space-y-3 text-sm'>
              {(theirAddresses.length
                ? theirAddresses
                : [
                    {
                      id: 'x',
                      type: 'Shipping',
                      address: 'House 7, Road 3',
                      area: 'Dhanmondi',
                      city: cu.city,
                      default: true,
                    },
                  ]
              ).map((a) => (
                <li key={a.id} className='rounded-xl border p-3'>
                  <p className='mb-1 flex items-center gap-1.5 font-medium'>
                    <IconMapPin className='size-4' />
                    {a.type}
                    {a.default && (
                      <span className='text-muted-foreground text-xs font-normal'>
                        · Default
                      </span>
                    )}
                  </p>
                  <p className='text-muted-foreground'>
                    {a.address}, {a.area}, {a.city}
                  </p>
                </li>
              ))}
            </ul>
          </SectionCard>
          <SectionCard title='Customer notes'>
            <Textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              aria-label='Customer notes'
            />
            <Button
              size='sm'
              variant='outline'
              className='mt-2 w-full'
              onClick={() => toast.success('Note saved')}
            >
              Save note
            </Button>
          </SectionCard>
        </div>
      </div>
    </div>
  )
}
