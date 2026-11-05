import {
  IconBrowserCheck,
  IconBuildingWarehouse,
  IconCategory,
  IconChartBar,
  IconCreditCard,
  IconHelp,
  IconLayoutDashboard,
  IconMessages,
  IconNotification,
  IconPackage,
  IconPalette,
  IconReceipt,
  IconSettings,
  IconStar,
  IconTicket,
  IconTool,
  IconTruckDelivery,
  IconUserCog,
  IconUsers,
} from '@tabler/icons-react'
import { type SidebarData } from '../types'

export const sidebarData: SidebarData = {
  user: {
    name: 'Ayesha Rahman',
    email: 'ayesha@storely.io',
    avatar: '/avatars/shadcn.jpg',
  },
  navGroups: [
    {
      title: 'Overview',
      items: [
        { title: 'Dashboard', url: '/', icon: IconLayoutDashboard },
        { title: 'Reports', url: '/reports', icon: IconChartBar },
      ],
    },
    {
      title: 'Catalog',
      items: [
        { title: 'Products', url: '/products', icon: IconPackage },
        { title: 'Categories', url: '/categories', icon: IconCategory },
        { title: 'Inventory', url: '/inventory', icon: IconBuildingWarehouse },
        { title: 'Reviews', url: '/reviews', icon: IconStar },
      ],
    },
    {
      title: 'Sales',
      items: [
        { title: 'Orders', url: '/orders', icon: IconReceipt, badge: '12' },
        { title: 'Customers', url: '/customers', icon: IconUsers },
        { title: 'Payments', url: '/payments', icon: IconCreditCard },
        { title: 'Shipping', url: '/shipping', icon: IconTruckDelivery },
        { title: 'Coupons', url: '/coupons', icon: IconTicket },
      ],
    },
    {
      title: 'General',
      items: [
        { title: 'Messages', url: '/chats', icon: IconMessages, badge: '3' },
        {
          title: 'Settings',
          icon: IconSettings,
          items: [
            { title: 'Profile', url: '/settings', icon: IconUserCog },
            { title: 'Account', url: '/settings/account', icon: IconTool },
            {
              title: 'Appearance',
              url: '/settings/appearance',
              icon: IconPalette,
            },
            {
              title: 'Notifications',
              url: '/settings/notifications',
              icon: IconNotification,
            },
            {
              title: 'Display',
              url: '/settings/display',
              icon: IconBrowserCheck,
            },
          ],
        },
        { title: 'Help Center', url: '/help-center', icon: IconHelp },
      ],
    },
  ],
}
