import {
  IconCurrencyDollar,
  IconPackage,
  IconShoppingBag,
  IconUsers,
} from '@tabler/icons-react'

export type Period = 'this-year' | 'last-year'

export const stats = [
  {
    title: 'Total Revenue',
    value: '$84,254',
    change: 12.5,
    caption: 'vs last month',
    icon: IconCurrencyDollar,
  },
  {
    title: 'Total Orders',
    value: '3,428',
    change: 8.2,
    caption: 'vs last month',
    icon: IconShoppingBag,
  },
  {
    title: 'Products',
    value: '1,286',
    change: 4.1,
    caption: '24 added this week',
    icon: IconPackage,
  },
  {
    title: 'Customers',
    value: '12.4k',
    change: -2.3,
    caption: 'vs last month',
    icon: IconUsers,
  },
] as const

const months = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

const revenueThisYear = [
  6.2, 4.8, 6.9, 5.1, 6.4, 4.6, 5.3, 6.1, 7.4, 8.1, 6.3, 7.0,
]
const ordersThisYear = [
  312, 248, 351, 266, 322, 231, 274, 309, 386, 412, 318, 359,
]
const revenueLastYear = [
  4.1, 3.9, 4.6, 4.2, 5.0, 4.4, 4.8, 5.2, 5.6, 6.3, 5.4, 6.8,
]
const ordersLastYear = [
  220, 205, 241, 219, 260, 228, 246, 270, 291, 330, 281, 352,
]

export const revenueSeries: Record<
  Period,
  { month: string; revenue: number; orders: number }[]
> = {
  'this-year': months.map((month, i) => ({
    month,
    revenue: revenueThisYear[i] * 1000,
    orders: ordersThisYear[i],
  })),
  'last-year': months.map((month, i) => ({
    month,
    revenue: revenueLastYear[i] * 1000,
    orders: ordersLastYear[i],
  })),
}

export type Segment = {
  key: string
  label: string
  value: number
  color: string
}

export const customerSegments: Record<'all' | 'web' | 'mobile', Segment[]> = {
  all: [
    {
      key: 'returning',
      label: 'Returning',
      value: 6840,
      color: 'var(--chart-1)',
    },
    { key: 'new', label: 'New', value: 3720, color: 'var(--chart-2)' },
    {
      key: 'retargeted',
      label: 'Retargeted',
      value: 1840,
      color: 'var(--chart-3)',
    },
  ],
  web: [
    {
      key: 'returning',
      label: 'Returning',
      value: 3910,
      color: 'var(--chart-1)',
    },
    { key: 'new', label: 'New', value: 2480, color: 'var(--chart-2)' },
    {
      key: 'retargeted',
      label: 'Retargeted',
      value: 960,
      color: 'var(--chart-3)',
    },
  ],
  mobile: [
    {
      key: 'returning',
      label: 'Returning',
      value: 2930,
      color: 'var(--chart-1)',
    },
    { key: 'new', label: 'New', value: 1240, color: 'var(--chart-2)' },
    {
      key: 'retargeted',
      label: 'Retargeted',
      value: 880,
      color: 'var(--chart-3)',
    },
  ],
}

export type OrderStatus =
  | 'Delivered'
  | 'Processing'
  | 'Shipped'
  | 'Cancelled'
  | 'Pending'

export const recentOrders: {
  id: string
  customer: string
  email: string
  date: string
  items: number
  amount: number
  payment: 'Paid' | 'Unpaid' | 'Refunded'
  status: OrderStatus
}[] = [
  {
    id: '#ORD-2048',
    customer: 'Sadia Islam',
    email: 'sadia@mail.com',
    date: 'Nov 05, 2026',
    items: 3,
    amount: 248,
    payment: 'Paid',
    status: 'Processing',
  },
  {
    id: '#ORD-2047',
    customer: 'Liam Carter',
    email: 'liam.c@mail.com',
    date: 'Nov 05, 2026',
    items: 1,
    amount: 125,
    payment: 'Paid',
    status: 'Shipped',
  },
  {
    id: '#ORD-2046',
    customer: 'Mei Tanaka',
    email: 'mei.t@mail.com',
    date: 'Nov 04, 2026',
    items: 5,
    amount: 612.5,
    payment: 'Paid',
    status: 'Delivered',
  },
  {
    id: '#ORD-2045',
    customer: 'Omar Haddad',
    email: 'omar@mail.com',
    date: 'Nov 04, 2026',
    items: 2,
    amount: 89.99,
    payment: 'Unpaid',
    status: 'Pending',
  },
  {
    id: '#ORD-2044',
    customer: 'Elena Rossi',
    email: 'elena.r@mail.com',
    date: 'Nov 03, 2026',
    items: 4,
    amount: 356,
    payment: 'Refunded',
    status: 'Cancelled',
  },
  {
    id: '#ORD-2043',
    customer: 'Noah Kim',
    email: 'noah.k@mail.com',
    date: 'Nov 03, 2026',
    items: 2,
    amount: 210,
    payment: 'Paid',
    status: 'Delivered',
  },
]

export type ProductStatus = 'In Stock' | 'Low Stock' | 'Out of Stock'

export const topProducts: {
  id: string
  name: string
  category: string
  sold: number
  price: number
  stock: number
  status: ProductStatus
  hue: number
}[] = [
  {
    id: 'P-1001',
    name: 'Wireless Earbuds Pro',
    category: 'Audio',
    sold: 430,
    price: 210,
    stock: 182,
    status: 'In Stock',
    hue: 281,
  },
  {
    id: 'P-1002',
    name: 'Smart Fitness Watch',
    category: 'Wearables',
    sold: 324,
    price: 125,
    stock: 4,
    status: 'Low Stock',
    hue: 25,
  },
  {
    id: 'P-1003',
    name: 'Portable Blender',
    category: 'Kitchen',
    sold: 200,
    price: 56,
    stock: 96,
    status: 'In Stock',
    hue: 160,
  },
  {
    id: 'P-1004',
    name: 'Gaming Mouse RGB',
    category: 'Accessories',
    sold: 186,
    price: 79,
    stock: 0,
    status: 'Out of Stock',
    hue: 240,
  },
  {
    id: 'P-1005',
    name: 'Minimal Desk Lamp',
    category: 'Home',
    sold: 152,
    price: 48,
    stock: 64,
    status: 'In Stock',
    hue: 70,
  },
]

export const earnings = {
  week: [
    { date: 'Nov 05', items: 40, tax: 20, earning: 9513 },
    { date: 'Nov 04', items: 50, tax: 40, earning: 11240 },
    { date: 'Nov 03', items: 35, tax: 12, earning: 7820 },
    { date: 'Nov 02', items: 25, tax: 16, earning: 5904 },
    { date: 'Nov 01', items: 21, tax: 12, earning: 4875 },
  ],
  month: [
    { date: 'November', items: 171, tax: 100, earning: 39352 },
    { date: 'October', items: 812, tax: 486, earning: 81090 },
    { date: 'September', items: 744, tax: 431, earning: 74014 },
    { date: 'August', items: 610, tax: 352, earning: 61028 },
    { date: 'July', items: 532, tax: 318, earning: 53077 },
  ],
}
