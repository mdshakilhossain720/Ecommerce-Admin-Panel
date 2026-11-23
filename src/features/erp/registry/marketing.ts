import {
  IconMail,
  IconMessage,
  IconShoppingCartOff,
  IconUsers,
} from '@tabler/icons-react'
import { money as fmtMoney, num } from '@/lib/format'
import * as m from '../data/mock'
import { c, money, rows, sum, type SectionRegistry } from './helpers'

const audience = [
  'All subscribers',
  'VIP customers',
  'Inactive 90 days',
  'Recent buyers',
  'Dhaka customers',
  'App users',
]

export const marketing: SectionRegistry = {
  email: {
    kind: 'table',
    title: 'Email Campaigns',
    description: 'Newsletters and promotional emails to customer segments.',
    stats: [
      {
        title: 'Emails sent (30d)',
        value: num(sum(m.emailCampaigns, (e) => e.recipients)),
        icon: IconMail,
      },
      {
        title: 'Avg. open rate',
        value: `${(sum(m.emailCampaigns, (e) => e.openRate) / m.emailCampaigns.length).toFixed(1)}%`,
        icon: IconMail,
        change: 2.1,
      },
      {
        title: 'Avg. click rate',
        value: `${(sum(m.emailCampaigns, (e) => e.clickRate) / m.emailCampaigns.length).toFixed(1)}%`,
        icon: IconMail,
      },
    ],
    rows: rows(m.emailCampaigns),
    columns: [
      c('name', 'Campaign', 'strong'),
      c('segment', 'Segment'),
      c('recipients', 'Recipients', 'number', { align: 'right' }),
      c('openRate', 'Open rate', 'percent', { align: 'right' }),
      c('clickRate', 'Click rate', 'percent', {
        align: 'right',
        hideOnMobile: true,
      }),
      c('date', 'Date', 'date', { hideOnMobile: true }),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['name', 'segment'],
    tabsKey: 'status',
    form: {
      entity: 'Email campaign',
      fields: [
        { name: 'name', label: 'Campaign name', required: true },
        {
          name: 'segment',
          label: 'Audience',
          type: 'select',
          options: audience,
        },
        { name: 'subject', label: 'Subject line', required: true, full: true },
        { name: 'body', label: 'Message', type: 'textarea', required: true },
        { name: 'date', label: 'Send on', type: 'date' },
      ],
    },
    rowAction: {
      label: 'Send test email',
      toast: 'Test email sent to ayesha@storely.io',
    },
  },
  sms: {
    kind: 'table',
    title: 'SMS Campaigns',
    description:
      'Bulk SMS through your configured gateway. 160 characters per segment.',
    rows: rows(m.smsCampaigns),
    columns: [
      c('name', 'Campaign', 'strong'),
      c('segment', 'Segment'),
      c('recipients', 'Recipients', 'number', { align: 'right' }),
      c('delivered', 'Delivered', 'percent', { align: 'right' }),
      money('cost', 'Cost'),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['name'],
    tabsKey: 'status',
    form: {
      entity: 'SMS campaign',
      fields: [
        { name: 'name', label: 'Campaign name', required: true },
        {
          name: 'segment',
          label: 'Audience',
          type: 'select',
          options: audience,
        },
        {
          name: 'message',
          label: 'Message (max 160 chars)',
          type: 'textarea',
          required: true,
        },
        { name: 'date', label: 'Send on', type: 'date' },
      ],
    },
  },
  push: {
    kind: 'table',
    title: 'Push Notifications',
    description: 'Mobile app and browser push messages.',
    rows: rows(m.pushNotifications),
    columns: [
      c('title', 'Notification', 'strong'),
      c('audience', 'Audience'),
      c('sent', 'Sent', 'number', { align: 'right' }),
      c('openRate', 'Open rate', 'percent', { align: 'right' }),
      c('status', 'Status', 'status'),
      c('date', 'Date', 'date', { hideOnMobile: true }),
    ],
    searchKeys: ['title'],
    form: {
      entity: 'Notification',
      fields: [
        { name: 'title', label: 'Title', required: true, full: true },
        { name: 'body', label: 'Body', type: 'textarea', required: true },
        {
          name: 'audience',
          label: 'Audience',
          type: 'select',
          options: [
            'All app users',
            'Android users',
            'iOS users',
            'Wishlist watchers',
          ],
        },
        { name: 'link', label: 'Deep link' },
      ],
    },
  },
  campaigns: {
    kind: 'table',
    title: 'Promotional Campaigns',
    description: 'Cross-channel campaigns linked to coupons and flash sales.',
    rows: rows(m.campaigns),
    columns: [
      c('name', 'Campaign', 'strong'),
      c('channels', 'Channels'),
      money('spent', 'Spent'),
      money('revenue', 'Revenue'),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['name'],
    tabsKey: 'status',
  },
  'abandoned-carts': {
    kind: 'table',
    title: 'Abandoned Carts',
    description: 'Recover carts with automated reminders (1h, 24h, 72h).',
    stats: [
      {
        title: 'Abandoned (14d)',
        value: num(m.abandonedCarts.length),
        icon: IconShoppingCartOff,
        tone: 'warning',
      },
      {
        title: 'Value at risk',
        value: fmtMoney(
          sum(m.abandonedCarts, (a) => a.value),
          { compact: true }
        ),
        icon: IconShoppingCartOff,
      },
      {
        title: 'Recovered',
        value: num(
          m.abandonedCarts.filter((a) => a.status === 'Recovered').length
        ),
        icon: IconShoppingCartOff,
        tone: 'success',
        change: 4.4,
      },
    ],
    rows: rows(m.abandonedCarts),
    columns: [
      c('customer', 'Customer', 'person'),
      c('items', 'Items', 'number', { align: 'right' }),
      money('value', 'Cart value'),
      c('stage', 'Dropped at', 'text', { hideOnMobile: true }),
      c('reminders', 'Reminders', 'number', { align: 'right' }),
      c('date', 'Date', 'datetime', { hideOnMobile: true }),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['customer', 'email'],
    tabsKey: 'status',
    rowAction: { label: 'Send reminder', toast: 'Reminder email sent' },
  },
  subscribers: {
    kind: 'table',
    title: 'Newsletter Subscribers',
    description: 'People who opted in to marketing emails.',
    stats: [
      {
        title: 'Subscribed',
        value: num(
          m.subscribers.filter((s) => s.status === 'Subscribed').length
        ),
        icon: IconUsers,
        change: 3.8,
      },
      {
        title: 'Unsubscribed',
        value: num(
          m.subscribers.filter((s) => s.status === 'Unsubscribed').length
        ),
        icon: IconMessage,
        tone: 'warning',
      },
    ],
    rows: rows(m.subscribers),
    columns: [
      c('email', 'Email', 'strong'),
      c('source', 'Source'),
      c('date', 'Subscribed', 'date'),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['email'],
    filters: [
      { key: 'source', label: 'Source' },
      { key: 'status', label: 'Status' },
    ],
  },
  segments: {
    kind: 'table',
    title: 'Customer Segments',
    description: 'Rule-based audiences for targeting campaigns.',
    rows: rows(m.segments),
    columns: [
      c('name', 'Segment', 'strong'),
      c('rule', 'Rule'),
      c('customers', 'Customers', 'number', { align: 'right' }),
      c('updated', 'Refreshed', 'date'),
    ],
    searchKeys: ['name', 'rule'],
    form: {
      entity: 'Segment',
      fields: [
        { name: 'name', label: 'Segment name', required: true },
        {
          name: 'rule',
          label: 'Rule',
          type: 'textarea',
          required: true,
          placeholder: 'Total spend > ৳50,000 AND city = Dhaka',
        },
      ],
    },
  },
}
