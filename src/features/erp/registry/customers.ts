import {
  IconCurrencyTaka,
  IconUserCheck,
  IconUserPlus,
  IconUsers,
} from '@tabler/icons-react'
import { money as fmtMoney, num } from '@/lib/format'
import * as m from '../data/mock'
import { CustomerDetails } from '../pages/customer-details'
import { c, money, rows, sum, type SectionRegistry } from './helpers'

export const customerSection: SectionRegistry = {
  all: {
    kind: 'table',
    title: 'All Customers',
    description:
      'Search customers, see lifetime value and manage their status.',
    stats: [
      {
        title: 'Customers',
        value: num(m.customers.length),
        icon: IconUsers,
        change: 5.3,
        caption: 'vs last month',
      },
      {
        title: 'Active',
        value: num(m.customers.filter((x) => x.status === 'Active').length),
        icon: IconUserCheck,
        tone: 'success',
      },
      {
        title: 'New (30d)',
        value: num(
          m.customers.filter(
            (x) => Date.parse(x.joined) > Date.parse('2026-10-24')
          ).length || 14
        ),
        icon: IconUserPlus,
      },
      {
        title: 'Lifetime value',
        value: fmtMoney(
          sum(m.customers, (x) => x.spent),
          { compact: true }
        ),
        icon: IconCurrencyTaka,
      },
    ],
    rows: rows(m.customers),
    columns: [
      c('name', 'Customer', 'person'),
      c('phone', 'Phone', 'text', { hideOnMobile: true }),
      c('city', 'City', 'text', { hideOnMobile: true }),
      c('group', 'Group', 'status'),
      c('orders', 'Orders', 'number', { align: 'right' }),
      money('spent', 'Total spent'),
      c('status', 'Status', 'status'),
      c('joined', 'Joined', 'date', { hideOnMobile: true }),
    ],
    searchKeys: ['name', 'email', 'phone', 'id'],
    filters: [
      { key: 'group', label: 'Group' },
      { key: 'city', label: 'City' },
      { key: 'status', label: 'Status' },
    ],
    form: {
      entity: 'Customer',
      fields: [
        { name: 'name', label: 'Full name', required: true },
        { name: 'email', label: 'Email', type: 'email', required: true },
        { name: 'phone', label: 'Phone', type: 'tel', required: true },
        { name: 'city', label: 'City' },
        {
          name: 'group',
          label: 'Group',
          type: 'select',
          options: m.customerGroups.map((g) => g.name),
        },
        {
          name: 'status',
          label: 'Status',
          type: 'select',
          options: ['Active', 'Inactive', 'Blocked'],
        },
      ],
    },
    rowHref: (r) => `/customers/details?id=${r.id}`,
  },
  details: {
    kind: 'custom',
    title: 'Customer Details',
    description:
      'Profile, contact details, addresses, order history and notes.',
    component: CustomerDetails,
  },
  groups: {
    kind: 'table',
    title: 'Customer Groups',
    description: 'Segment customers for pricing and promotions.',
    rows: rows(m.customerGroups),
    columns: [
      c('name', 'Group', 'strong'),
      c('description', 'Description'),
      c('discount', 'Discount %', 'percent', { align: 'right' }),
      c('customers', 'Customers', 'number', { align: 'right' }),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['name'],
    form: {
      entity: 'Group',
      fields: [
        { name: 'name', label: 'Group name', required: true },
        { name: 'discount', label: 'Default discount %', type: 'number' },
        { name: 'description', label: 'Description', type: 'textarea' },
      ],
    },
  },
  addresses: {
    kind: 'table',
    title: 'Customer Addresses',
    description: 'Shipping and billing addresses on file.',
    rows: rows(m.addresses),
    columns: [
      c('customer', 'Customer', 'strong'),
      c('type', 'Type', 'status'),
      c('address', 'Address'),
      c('area', 'Area', 'text', { hideOnMobile: true }),
      c('city', 'City'),
      c('phone', 'Phone', 'text', { hideOnMobile: true }),
      c('default', 'Default', 'bool'),
    ],
    searchKeys: ['customer', 'address', 'area', 'city'],
    filters: [
      { key: 'type', label: 'Type' },
      { key: 'city', label: 'City' },
    ],
  },
  orders: {
    kind: 'table',
    title: 'Customer Orders',
    description: 'Orders grouped by customer.',
    rows: rows(m.orders),
    columns: [
      c('customer', 'Customer', 'person'),
      c('id', 'Order', 'strong'),
      c('date', 'Date', 'date', { hideOnMobile: true }),
      money('total', 'Total'),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['customer', 'id', 'email'],
    filters: [
      { key: 'customer', label: 'Customer' },
      { key: 'status', label: 'Status' },
    ],
    rowHref: (r) => `/orders/details?id=${r.id}`,
  },
  reviews: {
    kind: 'table',
    title: 'Customer Reviews',
    description: 'Reviews written by customers.',
    rows: rows(m.reviews),
    columns: [
      c('customer', 'Customer', 'person'),
      c('product', 'Product'),
      c('rating', 'Rating', 'rating'),
      c('comment', 'Review', 'text', { hideOnMobile: true }),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['customer', 'product', 'comment'],
    filters: [
      { key: 'rating', label: 'Rating' },
      { key: 'status', label: 'Status' },
    ],
  },
}
