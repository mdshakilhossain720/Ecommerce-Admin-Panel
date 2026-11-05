import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { IconArrowRight } from '@tabler/icons-react'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { StatusBadge } from '@/components/status-badge'
import { recentOrders, type OrderStatus } from '../data/dashboard-data'
import { RowActions } from './row-actions'
import { SectionCard } from './section-card'

const filters: ('All' | OrderStatus)[] = [
  'All',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
]

const initials = (name: string) =>
  name
    .split(' ')
    .map((p) => p[0])
    .join('')

const money = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD' })

export function RecentOrders() {
  const [filter, setFilter] = useState<(typeof filters)[number]>('All')
  const rows =
    filter === 'All'
      ? recentOrders
      : recentOrders.filter((o) => o.status === filter)

  return (
    <SectionCard
      title='Recent Orders'
      className='lg:col-span-2'
      contentClassName='px-0 sm:px-0 pb-2 sm:pb-2'
      action={
        <Button asChild variant='ghost' size='sm' className='text-primary'>
          <Link to='/orders'>
            View all <IconArrowRight />
          </Link>
        </Button>
      }
    >
      <div className='no-scrollbar flex gap-2 overflow-x-auto px-5 pb-4 sm:px-6'>
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              'rounded-full border px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors',
              filter === f
                ? 'border-primary bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted'
            )}
          >
            {f}
          </button>
        ))}
      </div>
      <Table>
        <TableHeader>
          <TableRow className='hover:bg-transparent'>
            <TableHead className='pl-5 sm:pl-6'>Order</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead className='hidden md:table-cell'>Date</TableHead>
            <TableHead className='hidden sm:table-cell'>Payment</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className='text-right'>Amount</TableHead>
            <TableHead className='w-12 pr-5 sm:pr-6'>
              <span className='sr-only'>Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((o) => (
            <TableRow key={o.id}>
              <TableCell className='pl-5 font-medium sm:pl-6'>{o.id}</TableCell>
              <TableCell>
                <div className='flex items-center gap-3'>
                  <Avatar className='size-8'>
                    <AvatarFallback className='bg-accent text-accent-foreground text-xs font-medium'>
                      {initials(o.customer)}
                    </AvatarFallback>
                  </Avatar>
                  <div className='min-w-0'>
                    <p className='truncate text-sm font-medium'>{o.customer}</p>
                    <p className='text-muted-foreground hidden truncate text-xs lg:block'>
                      {o.email}
                    </p>
                  </div>
                </div>
              </TableCell>
              <TableCell className='text-muted-foreground hidden md:table-cell'>
                {o.date}
              </TableCell>
              <TableCell className='hidden sm:table-cell'>
                <span className='text-muted-foreground text-sm'>
                  {o.payment}
                </span>
              </TableCell>
              <TableCell>
                <StatusBadge status={o.status} />
              </TableCell>
              <TableCell className='text-right font-medium tabular-nums'>
                {money(o.amount)}
              </TableCell>
              <TableCell className='pr-5 sm:pr-6'>
                <RowActions label={o.id} />
              </TableCell>
            </TableRow>
          ))}
          {rows.length === 0 && (
            <TableRow>
              <TableCell
                colSpan={7}
                className='text-muted-foreground h-24 text-center'
              >
                No {filter.toLowerCase()} orders.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </SectionCard>
  )
}
