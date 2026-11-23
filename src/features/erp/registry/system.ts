import { IconDatabase } from '@tabler/icons-react'
import * as m from '../data/mock'
import type { FieldSpec, SettingsSpec } from '../types'
import { c, rows, type SectionRegistry } from './helpers'

const settings = (
  title: string,
  description: string,
  sections: { title: string; description?: string; fields: FieldSpec[] }[]
): SettingsSpec => ({ kind: 'settings', title, description, sections })

const secret = (name: string, label: string): FieldSpec => ({
  name,
  label,
  type: 'password',
  placeholder: '•••••••• (stored on server)',
  help: 'Write-only. Saved values are never sent back to the browser.',
})

export const system: SectionRegistry = {
  general: settings('General Settings', 'Store-wide defaults.', [
    {
      title: 'Regional',
      fields: [
        {
          name: 'timezone',
          label: 'Timezone',
          type: 'select',
          options: ['Asia/Dhaka (GMT+6)', 'Asia/Kolkata (GMT+5:30)', 'UTC'],
        },
        {
          name: 'language',
          label: 'Admin language',
          type: 'select',
          options: ['English', 'বাংলা'],
        },
        {
          name: 'dateFormat',
          label: 'Date format',
          type: 'select',
          options: ['DD MMM YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD'],
        },
        {
          name: 'weightUnit',
          label: 'Weight unit',
          type: 'select',
          options: ['kg', 'g'],
        },
      ],
    },
    {
      title: 'Orders',
      fields: [
        { name: 'prefix', label: 'Order ID prefix', defaultValue: 'ORD-' },
        {
          name: 'autoCancel',
          label: 'Auto-cancel unpaid orders after (hours)',
          type: 'number',
          defaultValue: 48,
        },
        {
          name: 'guestCheckout',
          label: 'Allow guest checkout',
          type: 'switch',
          defaultValue: true,
        },
        {
          name: 'reserveStock',
          label: 'Reserve stock when order is placed',
          type: 'switch',
          defaultValue: true,
        },
      ],
    },
  ]),
  store: settings(
    'Store Information',
    'Your business details, logo and favicon.',
    [
      {
        title: 'Business',
        fields: [
          {
            name: 'storeName',
            label: 'Store name',
            required: true,
            defaultValue: 'Storely',
          },
          {
            name: 'legalName',
            label: 'Legal name',
            defaultValue: 'Storely Commerce Ltd.',
          },
          {
            name: 'email',
            label: 'Store email',
            type: 'email',
            required: true,
            defaultValue: 'hello@storely.io',
          },
          {
            name: 'phone',
            label: 'Phone',
            type: 'tel',
            defaultValue: '+880 1700-000000',
          },
          {
            name: 'bin',
            label: 'BIN / VAT registration',
            defaultValue: '004512398-0101',
          },
          { name: 'tradeLicense', label: 'Trade license no.' },
        ],
      },
      {
        title: 'Address',
        fields: [
          {
            name: 'address',
            label: 'Street address',
            type: 'textarea',
            defaultValue: 'House 42, Road 11, Banani',
          },
          { name: 'city', label: 'City', defaultValue: 'Dhaka' },
          { name: 'postcode', label: 'Postcode', defaultValue: '1213' },
        ],
      },
      {
        title: 'Branding',
        fields: [
          {
            name: 'logo',
            label: 'Logo',
            type: 'file',
            placeholder: 'SVG or PNG, 512×128',
          },
          {
            name: 'favicon',
            label: 'Favicon',
            type: 'file',
            placeholder: 'PNG, 64×64',
          },
          {
            name: 'brandColor',
            label: 'Brand colour',
            type: 'color',
            defaultValue: '#6d5df5',
          },
        ],
      },
    ]
  ),
  currency: settings('Currency Settings', 'How prices are displayed.', [
    {
      title: 'Currency',
      fields: [
        {
          name: 'currency',
          label: 'Store currency',
          type: 'select',
          options: [
            'BDT — Bangladeshi Taka (৳)',
            'USD — US Dollar ($)',
            'INR — Indian Rupee (₹)',
          ],
        },
        {
          name: 'symbolPos',
          label: 'Symbol position',
          type: 'select',
          options: ['Before amount (৳1,250)', 'After amount (1,250৳)'],
        },
        {
          name: 'grouping',
          label: 'Number grouping',
          type: 'select',
          options: ['Lakh (12,45,800)', 'Thousand (1,245,800)'],
        },
        {
          name: 'decimals',
          label: 'Decimal places',
          type: 'number',
          defaultValue: 0,
        },
        {
          name: 'multiCurrency',
          label: 'Show prices in visitor currency',
          type: 'switch',
          full: true,
        },
      ],
    },
  ]),
  tax: settings('Tax Settings', 'VAT rates and how they apply.', [
    {
      title: 'VAT',
      fields: [
        {
          name: 'enabled',
          label: 'Charge VAT',
          type: 'switch',
          defaultValue: true,
          full: true,
        },
        {
          name: 'rate',
          label: 'Standard rate (%)',
          type: 'number',
          defaultValue: 5,
        },
        {
          name: 'reduced',
          label: 'Reduced rate (%)',
          type: 'number',
          defaultValue: 2.5,
        },
        {
          name: 'inclusive',
          label: 'Prices include VAT',
          type: 'select',
          options: [
            'Yes — prices are VAT inclusive',
            'No — add VAT at checkout',
          ],
        },
        {
          name: 'shippingTaxable',
          label: 'Apply VAT to shipping',
          type: 'switch',
        },
      ],
    },
  ]),
  shipping: settings(
    'Shipping Settings',
    'Defaults used when calculating delivery.',
    [
      {
        title: 'Defaults',
        fields: [
          {
            name: 'origin',
            label: 'Ship-from warehouse',
            type: 'select',
            options: m.warehouses.map((w) => w.name),
          },
          {
            name: 'freeOver',
            label: 'Free shipping over',
            type: 'money',
            defaultValue: 3000,
          },
          {
            name: 'codFee',
            label: 'COD charge (%)',
            type: 'number',
            defaultValue: 1,
          },
          {
            name: 'defaultCourier',
            label: 'Default courier',
            type: 'select',
            options: ['Pathao', 'Steadfast', 'REDX', 'Paperfly'],
          },
          {
            name: 'autoBook',
            label: 'Book courier automatically when order is Ready to Ship',
            type: 'switch',
            full: true,
          },
        ],
      },
    ]
  ),
  payment: settings(
    'Payment Settings',
    'Gateway credentials are sent to the server and stored encrypted.',
    [
      {
        title: 'bKash',
        fields: [
          {
            name: 'bkashEnabled',
            label: 'Enable bKash',
            type: 'switch',
            defaultValue: true,
            full: true,
          },
          { name: 'bkashAppKey', label: 'App key' },
          secret('bkashSecret', 'App secret'),
        ],
      },
      {
        title: 'Nagad',
        fields: [
          {
            name: 'nagadEnabled',
            label: 'Enable Nagad',
            type: 'switch',
            defaultValue: true,
            full: true,
          },
          { name: 'nagadMerchant', label: 'Merchant ID' },
          secret('nagadKey', 'Private key'),
        ],
      },
      {
        title: 'SSLCommerz',
        fields: [
          {
            name: 'sslEnabled',
            label: 'Enable SSLCommerz',
            type: 'switch',
            defaultValue: true,
            full: true,
          },
          { name: 'sslStore', label: 'Store ID' },
          secret('sslPass', 'Store password'),
          { name: 'sslSandbox', label: 'Sandbox mode', type: 'switch' },
        ],
      },
      {
        title: 'Stripe & PayPal',
        fields: [
          { name: 'stripePk', label: 'Stripe publishable key' },
          secret('stripeSk', 'Stripe secret key'),
          { name: 'paypalClient', label: 'PayPal client ID' },
          secret('paypalSecret', 'PayPal secret'),
        ],
      },
      {
        title: 'Cash on Delivery',
        fields: [
          {
            name: 'codEnabled',
            label: 'Enable COD',
            type: 'switch',
            defaultValue: true,
          },
          {
            name: 'codMax',
            label: 'Maximum COD order',
            type: 'money',
            defaultValue: 50000,
          },
        ],
      },
    ]
  ),
  notifications: settings(
    'Notification Settings',
    'Which events notify customers and staff.',
    [
      {
        title: 'Customer notifications',
        fields: [
          {
            name: 'nOrderPlaced',
            label: 'Order placed (email + SMS)',
            type: 'switch',
            defaultValue: true,
          },
          {
            name: 'nShipped',
            label: 'Order shipped',
            type: 'switch',
            defaultValue: true,
          },
          {
            name: 'nDelivered',
            label: 'Order delivered',
            type: 'switch',
            defaultValue: true,
          },
          {
            name: 'nRefund',
            label: 'Refund processed',
            type: 'switch',
            defaultValue: true,
          },
        ],
      },
      {
        title: 'Staff alerts',
        fields: [
          {
            name: 'nNewOrder',
            label: 'New order',
            type: 'switch',
            defaultValue: true,
          },
          {
            name: 'nLowStock',
            label: 'Low stock',
            type: 'switch',
            defaultValue: true,
          },
          {
            name: 'nReturn',
            label: 'Return request',
            type: 'switch',
            defaultValue: true,
          },
          {
            name: 'alertEmail',
            label: 'Send staff alerts to',
            type: 'email',
            defaultValue: 'ops@storely.io',
          },
        ],
      },
    ]
  ),
  email: settings('Email Configuration', 'Outgoing mail server (SMTP).', [
    {
      title: 'SMTP',
      fields: [
        {
          name: 'host',
          label: 'SMTP host',
          required: true,
          defaultValue: 'smtp.mailgun.org',
        },
        { name: 'port', label: 'Port', type: 'number', defaultValue: 587 },
        {
          name: 'username',
          label: 'Username',
          defaultValue: 'postmaster@mg.storely.io',
        },
        secret('password', 'Password'),
        {
          name: 'encryption',
          label: 'Encryption',
          type: 'select',
          options: ['TLS', 'SSL', 'None'],
        },
        {
          name: 'from',
          label: 'From address',
          type: 'email',
          defaultValue: 'no-reply@storely.io',
        },
      ],
    },
  ]),
  sms: settings(
    'SMS Configuration',
    'Gateway for OTP, order updates and campaigns.',
    [
      {
        title: 'Gateway',
        fields: [
          {
            name: 'provider',
            label: 'Provider',
            type: 'select',
            options: ['SSL Wireless', 'Infobip', 'Twilio', 'BulkSMSBD'],
          },
          {
            name: 'senderId',
            label: 'Sender ID / Mask',
            defaultValue: 'STORELY',
          },
          { name: 'apiUser', label: 'API user' },
          secret('apiKey', 'API key'),
          {
            name: 'otp',
            label: 'Use for login OTP',
            type: 'switch',
            defaultValue: true,
          },
        ],
      },
    ]
  ),
  seo: settings(
    'SEO Settings',
    'Defaults for search engines and social sharing.',
    [
      {
        title: 'Defaults',
        fields: [
          {
            name: 'title',
            label: 'Default meta title',
            defaultValue: 'Storely — Shop electronics, fashion & home',
            full: true,
          },
          {
            name: 'description',
            label: 'Default meta description',
            type: 'textarea',
          },
          {
            name: 'ogImage',
            label: 'Social share image',
            type: 'file',
            full: true,
          },
        ],
      },
      {
        title: 'Indexing',
        fields: [
          {
            name: 'sitemap',
            label: 'Generate sitemap.xml',
            type: 'switch',
            defaultValue: true,
          },
          {
            name: 'indexing',
            label: 'Allow search engines to index',
            type: 'switch',
            defaultValue: true,
          },
          {
            name: 'gaId',
            label: 'Google Analytics ID',
            placeholder: 'G-XXXXXXX',
          },
          { name: 'pixel', label: 'Meta Pixel ID' },
        ],
      },
    ]
  ),
  api: settings(
    'API Configuration',
    'Keys for headless storefronts and integrations.',
    [
      {
        title: 'Storefront API',
        fields: [
          {
            name: 'publicKey',
            label: 'Public key',
            defaultValue: 'pk_live_51Nx…8Kq',
            help: 'Safe to use in the storefront.',
          },
          secret('secretKey', 'Secret key'),
          {
            name: 'rateLimit',
            label: 'Rate limit (requests/min)',
            type: 'number',
            defaultValue: 600,
          },
        ],
      },
      {
        title: 'Webhooks',
        fields: [
          {
            name: 'webhookUrl',
            label: 'Endpoint URL',
            placeholder: 'https://example.com/webhooks/storely',
            full: true,
          },
          {
            name: 'events',
            label: 'Events',
            type: 'select',
            options: ['All events', 'Orders only', 'Inventory only'],
          },
          secret('signing', 'Signing secret'),
        ],
      },
    ]
  ),
  backup: {
    kind: 'table',
    title: 'Backup & Restore',
    description: 'Daily automated backups are kept for 30 days.',
    stats: [
      {
        title: 'Last backup',
        value: 'Today 08:00',
        icon: IconDatabase,
        tone: 'success',
      },
      { title: 'Retention', value: '30 days', icon: IconDatabase },
      { title: 'Storage used', value: '1.9 GB', icon: IconDatabase },
    ],
    rows: rows(m.backups),
    columns: [
      c('id', 'Backup', 'mono'),
      c('type', 'Type'),
      c('size', 'Size'),
      c('date', 'Created', 'datetime'),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['id'],
    form: {
      entity: 'Backup',
      fields: [
        { name: 'type', label: 'Type', type: 'select', options: ['Manual'] },
        { name: 'note', label: 'Note', type: 'textarea' },
      ],
    },
    rowAction: {
      label: 'Restore this backup',
      toast: 'Restore queued — store enters maintenance mode',
    },
  },
  maintenance: settings(
    'Maintenance Mode',
    'Temporarily close the storefront. Admins can still sign in.',
    [
      {
        title: 'Status',
        fields: [
          {
            name: 'enabled',
            label: 'Enable maintenance mode',
            type: 'switch',
            full: true,
            help: 'Visitors see the message below instead of the store.',
          },
          {
            name: 'message',
            label: 'Message',
            type: 'textarea',
            defaultValue:
              'We are upgrading the store and will be back shortly.',
          },
          { name: 'until', label: 'Expected back at', type: 'date' },
          {
            name: 'allowIps',
            label: 'Allowed IPs',
            placeholder: '103.112.0.1, 103.112.0.2',
            full: true,
          },
        ],
      },
    ]
  ),
}
