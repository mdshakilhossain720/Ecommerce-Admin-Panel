import {
  IconDiscount,
  IconGift,
  IconTicket,
  IconTrophy,
} from '@tabler/icons-react'
import { money as fmtMoney, num } from '@/lib/format'
import * as m from '../data/mock'
import { c, money, rows, sum, type SectionRegistry } from './helpers'

const couponFields = [
  {
    name: 'code',
    label: 'Coupon code',
    required: true,
    placeholder: 'WINTER20',
  },
  {
    name: 'type',
    label: 'Discount type',
    type: 'select' as const,
    options: ['Percentage', 'Fixed', 'Free shipping'],
  },
  {
    name: 'value',
    label: 'Discount value',
    type: 'number' as const,
    required: true,
  },
  { name: 'minOrder', label: 'Minimum order amount', type: 'money' as const },
  {
    name: 'maxDiscount',
    label: 'Maximum discount',
    type: 'money' as const,
    help: 'Caps percentage discounts',
  },
  { name: 'usageLimit', label: 'Total usage limit', type: 'number' as const },
  {
    name: 'perCustomer',
    label: 'Limit per customer',
    type: 'number' as const,
    defaultValue: 1,
  },
  {
    name: 'scope',
    label: 'Applies to',
    type: 'select' as const,
    options: [
      'All products',
      'Specific products',
      'Specific categories',
      'Customer group',
    ],
  },
  { name: 'start', label: 'Start date', type: 'date' as const, required: true },
  { name: 'end', label: 'Expiry date', type: 'date' as const, required: true },
]

export const promotions: SectionRegistry = {
  coupons: {
    kind: 'table',
    title: 'Coupons',
    description:
      'Percentage, fixed and free-shipping codes with usage limits and validity dates.',
    stats: [
      {
        title: 'Active coupons',
        value: num(m.coupons.filter((x) => x.status === 'Active').length),
        icon: IconTicket,
        tone: 'success',
      },
      {
        title: 'Redemptions',
        value: num(sum(m.coupons, (x) => x.used)),
        icon: IconDiscount,
        change: 14.2,
      },
      {
        title: 'Discount given',
        value: fmtMoney(
          sum(m.coupons, (x) => x.used * (x.type === 'Fixed' ? x.value : 220)),
          { compact: true }
        ),
        icon: IconGift,
      },
    ],
    rows: rows(m.coupons),
    columns: [
      c('code', 'Code', 'mono'),
      c('type', 'Type'),
      c('value', 'Value', 'number', { align: 'right' }),
      money('minOrder', 'Min. order'),
      c('used', 'Used', 'progress', { maxKey: 'usageLimit' }),
      c('scope', 'Scope', 'text', { hideOnMobile: true }),
      c('end', 'Expires', 'date', { hideOnMobile: true }),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['code', 'scope'],
    filters: [
      { key: 'type', label: 'Type' },
      { key: 'status', label: 'Status' },
    ],
    form: { entity: 'Coupon', fields: couponFields },
  },
  'create-coupon': {
    kind: 'settings',
    title: 'Create Coupon',
    description: 'Set the discount, conditions, limits and validity window.',
    submitLabel: 'Create coupon',
    sections: [
      {
        title: 'Discount',
        description: 'What the customer gets.',
        fields: couponFields.slice(0, 3),
      },
      {
        title: 'Conditions',
        description: 'When the coupon can be applied.',
        fields: [
          ...couponFields.slice(3, 5),
          couponFields[7],
          {
            name: 'excludeSale',
            label: 'Exclude items already on sale',
            type: 'switch',
          },
        ],
      },
      {
        title: 'Usage limits',
        fields: [
          couponFields[5],
          couponFields[6],
          { name: 'firstOrder', label: 'First order only', type: 'switch' },
        ],
      },
      {
        title: 'Validity',
        fields: [
          couponFields[8],
          couponFields[9],
          {
            name: 'active',
            label: 'Active immediately',
            type: 'switch',
            defaultValue: true,
          },
        ],
      },
    ],
  },
  'flash-sales': {
    kind: 'table',
    title: 'Flash Sales',
    description: 'Time-boxed discounts with countdowns on the storefront.',
    rows: rows(m.flashSales),
    columns: [
      c('name', 'Flash sale', 'strong'),
      c('discount', 'Discount', 'percent', { align: 'right' }),
      c('products', 'Products', 'number', { align: 'right' }),
      c('sold', 'Units sold', 'number', { align: 'right' }),
      money('revenue', 'Revenue'),
      c('starts', 'Starts', 'datetime', { hideOnMobile: true }),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['name'],
    tabsKey: 'status',
    form: {
      entity: 'Flash sale',
      fields: [
        { name: 'name', label: 'Name', required: true, full: true },
        {
          name: 'discount',
          label: 'Discount %',
          type: 'number',
          required: true,
        },
        { name: 'products', label: 'Number of products', type: 'number' },
        { name: 'starts', label: 'Starts', type: 'date', required: true },
        { name: 'ends', label: 'Ends', type: 'date', required: true },
      ],
    },
  },
  campaigns: {
    kind: 'table',
    title: 'Campaign Management',
    description: 'Multi-channel promotional campaigns with budget and ROI.',
    rows: rows(m.campaigns),
    columns: [
      c('name', 'Campaign', 'strong'),
      c('type', 'Type'),
      c('channels', 'Channels', 'text', { hideOnMobile: true }),
      money('budget', 'Budget'),
      c('spent', 'Spent', 'progress', { maxKey: 'budget' }),
      money('revenue', 'Revenue'),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['name', 'channels'],
    filters: [
      { key: 'type', label: 'Type' },
      { key: 'status', label: 'Status' },
    ],
    form: {
      entity: 'Campaign',
      fields: [
        { name: 'name', label: 'Name', required: true, full: true },
        {
          name: 'type',
          label: 'Type',
          type: 'select',
          options: [
            'Seasonal',
            'Sale event',
            'Festival',
            'Lifecycle',
            'Loyalty',
          ],
        },
        { name: 'budget', label: 'Budget', type: 'money' },
        {
          name: 'channels',
          label: 'Channels',
          placeholder: 'Website, Email, Facebook',
        },
        { name: 'starts', label: 'Start', type: 'date' },
        { name: 'ends', label: 'End', type: 'date' },
      ],
    },
  },
  rules: {
    kind: 'table',
    title: 'Discount Rules',
    description:
      'Automatic discounts applied at checkout when conditions match. Lower priority runs first.',
    rows: rows(m.discountRules),
    columns: [
      c('priority', 'Priority', 'number'),
      c('name', 'Rule', 'strong'),
      c('condition', 'If'),
      c('action', 'Then'),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['name', 'condition'],
    form: {
      entity: 'Rule',
      fields: [
        { name: 'name', label: 'Rule name', required: true, full: true },
        {
          name: 'condition',
          label: 'Condition',
          required: true,
          placeholder: 'Cart qty ≥ 3',
        },
        {
          name: 'action',
          label: 'Action',
          required: true,
          placeholder: '10% off cart',
        },
        { name: 'priority', label: 'Priority', type: 'number' },
        {
          name: 'stackable',
          label: 'Can combine with coupons',
          type: 'switch',
        },
      ],
    },
  },
  banners: {
    kind: 'table',
    title: 'Promotional Banners',
    description:
      'Banners shown across the storefront with click-through tracking.',
    rows: rows(m.banners),
    columns: [
      c('title', 'Banner', 'product'),
      c('placement', 'Placement'),
      c('position', 'Order', 'number'),
      c('clicks', 'Clicks', 'number', { align: 'right' }),
      c('ctr', 'CTR', 'percent', { align: 'right' }),
      c('ends', 'Ends', 'date', { hideOnMobile: true }),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['title', 'placement'],
    form: {
      entity: 'Banner',
      fields: [
        { name: 'title', label: 'Title', required: true, full: true },
        {
          name: 'image',
          label: 'Banner image (1920×640)',
          type: 'file',
          full: true,
        },
        {
          name: 'placement',
          label: 'Placement',
          type: 'select',
          options: [
            'Homepage hero',
            'Homepage mid-strip',
            'Top announcement bar',
            'Category page',
          ],
        },
        { name: 'link', label: 'Link URL' },
        {
          name: 'status',
          label: 'Status',
          type: 'select',
          options: ['Active', 'Inactive'],
        },
      ],
    },
  },
  'gift-cards': {
    kind: 'table',
    title: 'Gift Cards',
    description: 'Issued gift cards and remaining balances.',
    stats: [
      {
        title: 'Issued value',
        value: fmtMoney(
          sum(m.giftCards, (g) => g.value),
          { compact: true }
        ),
        icon: IconGift,
      },
      {
        title: 'Outstanding balance',
        value: fmtMoney(
          sum(m.giftCards, (g) => g.balance),
          { compact: true }
        ),
        icon: IconGift,
        tone: 'warning',
      },
      {
        title: 'Redeemed',
        value: num(m.giftCards.filter((g) => g.status === 'Redeemed').length),
        icon: IconTicket,
        tone: 'success',
      },
    ],
    rows: rows(m.giftCards),
    columns: [
      c('id', 'Code', 'mono'),
      money('value', 'Value'),
      money('balance', 'Balance'),
      c('purchaser', 'Purchaser', 'text', { hideOnMobile: true }),
      c('recipient', 'Recipient'),
      c('expires', 'Expires', 'date', { hideOnMobile: true }),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['id', 'purchaser', 'recipient'],
    filters: [{ key: 'status', label: 'Status' }],
    form: {
      entity: 'Gift card',
      fields: [
        {
          name: 'value',
          label: 'Value',
          type: 'select',
          options: ['500', '1000', '2000', '5000', '10000'],
        },
        { name: 'recipient', label: 'Recipient name', required: true },
        {
          name: 'email',
          label: 'Recipient email',
          type: 'email',
          required: true,
        },
        { name: 'message', label: 'Message', type: 'textarea' },
      ],
    },
  },
  loyalty: {
    kind: 'table',
    title: 'Loyalty Points',
    description: 'Earn 1 point per ৳100. 100 points = ৳50 discount.',
    stats: [
      {
        title: 'Points issued',
        value: num(sum(m.loyaltyLedger, (l) => l.earned)),
        icon: IconTrophy,
      },
      {
        title: 'Points redeemed',
        value: num(sum(m.loyaltyLedger, (l) => l.redeemed)),
        icon: IconGift,
        tone: 'success',
      },
      {
        title: 'Liability',
        value: fmtMoney(sum(m.loyaltyLedger, (l) => l.balance) * 0.5, {
          compact: true,
        }),
        icon: IconDiscount,
        tone: 'warning',
      },
    ],
    rows: rows(m.loyaltyLedger),
    columns: [
      c('customer', 'Customer', 'person'),
      c('tier', 'Tier', 'status'),
      c('earned', 'Earned', 'number', { align: 'right' }),
      c('redeemed', 'Redeemed', 'number', { align: 'right' }),
      c('balance', 'Balance', 'number', { align: 'right' }),
      c('lastActivity', 'Last activity', 'date', { hideOnMobile: true }),
    ],
    searchKeys: ['customer'],
    filters: [{ key: 'tier', label: 'Tier' }],
    rowAction: { label: 'Adjust points', toast: 'Points adjusted' },
  },
}
