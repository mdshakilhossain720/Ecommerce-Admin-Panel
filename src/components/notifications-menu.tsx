import {
  IconBell,
  IconPackage,
  IconReceipt,
  IconStar,
} from '@tabler/icons-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const notifications = [
  {
    icon: IconReceipt,
    title: 'New order #ORD-2048',
    body: 'Sadia Islam placed an order of $248.00',
    time: '2m ago',
  },
  {
    icon: IconPackage,
    title: 'Low stock alert',
    body: 'Smart Fitness Watch has 4 units left',
    time: '1h ago',
  },
  {
    icon: IconStar,
    title: 'New 5★ review',
    body: '“Great sound quality!” on Wireless Earbuds Pro',
    time: '3h ago',
  },
]

export function NotificationsMenu() {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          variant='outline'
          size='icon'
          className='relative size-9 rounded-xl'
          aria-label='Notifications (3 unread)'
        >
          <IconBell className='size-[18px]' />
          <span className='bg-destructive ring-card absolute top-1.5 right-2 size-2 rounded-full ring-2' />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-80'>
        <DropdownMenuLabel className='flex items-center justify-between'>
          Notifications
          <span className='text-primary text-xs font-normal'>3 new</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {notifications.map((n) => (
          <DropdownMenuItem key={n.title} className='items-start gap-3 py-2.5'>
            <span className='bg-accent text-accent-foreground mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg'>
              <n.icon className='size-4' />
            </span>
            <span className='grid gap-0.5'>
              <span className='text-sm font-medium'>{n.title}</span>
              <span className='text-muted-foreground text-xs'>{n.body}</span>
              <span className='text-muted-foreground text-[11px]'>
                {n.time}
              </span>
            </span>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem className='text-primary justify-center text-sm font-medium'>
          View all notifications
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
