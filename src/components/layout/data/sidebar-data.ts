import type { LinkProps } from '@tanstack/react-router'
import { IconHelp, IconUserCog } from '@tabler/icons-react'
import { pageHref, sections } from '@/features/erp/nav'
import { type NavGroup, type SidebarData } from '../types'

// Module pages resolve through the dynamic /$section/$page route.
const to = (href: string) => href as LinkProps['to']

const groupOrder = [
  'Overview',
  'Commerce',
  'Customers & Payments',
  'Growth',
  'Insights',
  'Administration',
]

const moduleGroups: NavGroup[] = groupOrder.map((group) => ({
  title: group,
  items: sections
    .filter((s) => s.group === group)
    .map((s) => ({
      title: s.title,
      icon: s.icon,
      badge: s.slug === 'orders' ? '12' : undefined,
      items: s.pages.map((p) => ({
        title: p.title,
        url: to(pageHref(s.slug, p.slug)),
      })),
    })),
}))

export const sidebarData: SidebarData = {
  user: {
    name: 'Ayesha Rahman',
    email: 'ayesha@storely.io',
    avatar: '/avatars/shadcn.jpg',
  },
  navGroups: [
    ...moduleGroups,
    {
      title: 'Account',
      items: [
        { title: 'My Profile', url: '/settings', icon: IconUserCog },
        { title: 'Help Center', url: '/help-center', icon: IconHelp },
      ],
    },
  ],
}
