import * as m from '../data/mock'
import { HomepageManager } from '../pages/homepage-manager'
import type { SettingsSpec } from '../types'
import { c, rows, type SectionRegistry } from './helpers'

const pageEditor = (
  title: string,
  description: string,
  body: string
): SettingsSpec => ({
  kind: 'settings',
  title,
  description,
  submitLabel: 'Publish page',
  sections: [
    {
      title: 'Content',
      description: 'Shown on the storefront page.',
      fields: [
        {
          name: 'heading',
          label: 'Page heading',
          required: true,
          defaultValue: title,
          full: true,
        },
        {
          name: 'body',
          label: 'Body',
          type: 'textarea',
          defaultValue: body,
          required: true,
        },
        { name: 'image', label: 'Header image', type: 'file', full: true },
      ],
    },
    {
      title: 'SEO',
      fields: [
        {
          name: 'metaTitle',
          label: 'Meta title',
          defaultValue: `${title} | Storely`,
        },
        {
          name: 'slug',
          label: 'URL slug',
          defaultValue: `/${title.toLowerCase().replace(/[^a-z]+/g, '-')}`,
        },
        {
          name: 'metaDescription',
          label: 'Meta description',
          type: 'textarea',
        },
      ],
    },
    {
      title: 'Visibility',
      fields: [
        {
          name: 'published',
          label: 'Published',
          type: 'switch',
          defaultValue: true,
        },
        {
          name: 'footer',
          label: 'Show link in footer',
          type: 'switch',
          defaultValue: true,
        },
      ],
    },
  ],
})

const bannerColumns = [
  c('title', 'Banner', 'product'),
  c('placement', 'Placement'),
  c('position', 'Order', 'number'),
  c('ends', 'Ends', 'date', { hideOnMobile: true }),
  c('status', 'Status', 'status'),
]
const bannerForm = {
  entity: 'Banner',
  fields: [
    { name: 'title', label: 'Headline', required: true, full: true },
    { name: 'subtitle', label: 'Subheading', full: true },
    { name: 'image', label: 'Desktop image (1920×800)', type: 'file' as const },
    {
      name: 'mobileImage',
      label: 'Mobile image (800×1000)',
      type: 'file' as const,
    },
    { name: 'cta', label: 'Button label', defaultValue: 'Shop now' },
    { name: 'link', label: 'Button link' },
    { name: 'position', label: 'Sort order', type: 'number' as const },
    {
      name: 'status',
      label: 'Status',
      type: 'select' as const,
      options: ['Active', 'Inactive'],
    },
  ],
}

export const cms: SectionRegistry = {
  homepage: {
    kind: 'custom',
    title: 'Homepage Management',
    description:
      'Arrange hero, categories, flash sale, best sellers, new arrivals and more.',
    component: HomepageManager,
  },
  'hero-banners': {
    kind: 'table',
    title: 'Hero Banners',
    description: 'Slides in the homepage hero slider.',
    rows: rows(m.banners.filter((b) => b.placement === 'Homepage hero')),
    columns: bannerColumns,
    searchKeys: ['title'],
    form: bannerForm,
  },
  'promo-banners': {
    kind: 'table',
    title: 'Promotional Banners',
    description: 'Strips and tiles across the storefront.',
    rows: rows(m.banners.filter((b) => b.placement !== 'Homepage hero')),
    columns: bannerColumns,
    searchKeys: ['title'],
    form: bannerForm,
  },
  menus: {
    kind: 'table',
    title: 'Navigation Menus',
    description: 'Header, footer and mobile menus.',
    rows: rows(m.menus),
    columns: [
      c('name', 'Menu', 'strong'),
      c('location', 'Location'),
      c('items', 'Items', 'number', { align: 'right' }),
      c('updated', 'Updated', 'date'),
    ],
    searchKeys: ['name'],
    form: {
      entity: 'Menu',
      fields: [
        { name: 'name', label: 'Menu name', required: true },
        {
          name: 'location',
          label: 'Location',
          type: 'select',
          options: ['Header', 'Footer column 1', 'Footer column 2', 'Mobile'],
        },
      ],
    },
  },
  blog: {
    kind: 'table',
    title: 'Blog Management',
    description: 'Articles, guides and company news.',
    rows: rows(m.blogPosts),
    columns: [
      c('title', 'Title', 'strong'),
      c('category', 'Category'),
      c('author', 'Author', 'text', { hideOnMobile: true }),
      c('views', 'Views', 'number', { align: 'right' }),
      c('date', 'Date', 'date', { hideOnMobile: true }),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['title', 'author'],
    filters: [{ key: 'category', label: 'Category' }],
    tabsKey: 'status',
    form: {
      entity: 'Post',
      fields: [
        { name: 'title', label: 'Title', required: true, full: true },
        {
          name: 'category',
          label: 'Category',
          type: 'select',
          options: ['Style', 'Tech', 'Home', 'Company', 'Beauty'],
        },
        {
          name: 'status',
          label: 'Status',
          type: 'select',
          options: ['Draft', 'Scheduled', 'Published'],
        },
        { name: 'cover', label: 'Cover image', type: 'file', full: true },
        { name: 'body', label: 'Content', type: 'textarea', required: true },
      ],
    },
  },
  pages: {
    kind: 'table',
    title: 'Pages Management',
    description: 'Static storefront pages.',
    rows: rows(m.cmsPages),
    columns: [
      c('title', 'Page', 'strong'),
      c('slug', 'URL', 'mono'),
      c('template', 'Template'),
      c('updated', 'Updated', 'date'),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['title', 'slug'],
    form: {
      entity: 'Page',
      fields: [
        { name: 'title', label: 'Title', required: true },
        { name: 'slug', label: 'URL slug', required: true },
        {
          name: 'template',
          label: 'Template',
          type: 'select',
          options: ['Rich text', 'Landing page', 'Contact form'],
        },
      ],
    },
  },
  about: pageEditor(
    'About Us',
    'Tell your brand story.',
    'Storely started in Dhaka in 2021 with one idea: great products, delivered fast and fairly priced.'
  ),
  contact: {
    ...pageEditor(
      'Contact Us',
      'Contact details and form shown to customers.',
      'We usually reply within 2 business hours.'
    ),
    sections: [
      {
        title: 'Contact details',
        fields: [
          {
            name: 'email',
            label: 'Support email',
            type: 'email',
            defaultValue: 'support@storely.io',
            required: true,
          },
          {
            name: 'phone',
            label: 'Hotline',
            type: 'tel',
            defaultValue: '+880 1700-000000',
          },
          { name: 'whatsapp', label: 'WhatsApp', type: 'tel' },
          {
            name: 'hours',
            label: 'Opening hours',
            defaultValue: 'Sat–Thu, 10am–8pm',
          },
          {
            name: 'address',
            label: 'Address',
            type: 'textarea',
            defaultValue: 'House 42, Road 11, Banani, Dhaka 1213',
          },
        ],
      },
      {
        title: 'Contact form',
        fields: [
          {
            name: 'form',
            label: 'Show contact form',
            type: 'switch',
            defaultValue: true,
          },
          {
            name: 'map',
            label: 'Show map',
            type: 'switch',
            defaultValue: true,
          },
          {
            name: 'recipient',
            label: 'Send submissions to',
            type: 'email',
            defaultValue: 'support@storely.io',
          },
        ],
      },
    ],
  },
  privacy: pageEditor(
    'Privacy Policy',
    'How customer data is collected and used.',
    'We collect only the information needed to process your orders…'
  ),
  terms: pageEditor(
    'Terms & Conditions',
    'Rules for using the store.',
    'By placing an order you agree to the following terms…'
  ),
  faq: {
    kind: 'table',
    title: 'FAQ Management',
    description: 'Questions shown on the FAQ page and product pages.',
    rows: rows(m.faqs),
    columns: [
      c('order', 'Order', 'number'),
      c('question', 'Question', 'strong'),
      c('category', 'Category'),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['question'],
    filters: [{ key: 'category', label: 'Category' }],
    form: {
      entity: 'FAQ',
      fields: [
        { name: 'question', label: 'Question', required: true, full: true },
        { name: 'answer', label: 'Answer', type: 'textarea', required: true },
        {
          name: 'category',
          label: 'Category',
          type: 'select',
          options: ['Orders', 'Shipping', 'Payments', 'Returns', 'Account'],
        },
        {
          name: 'status',
          label: 'Status',
          type: 'select',
          options: ['Visible', 'Hidden'],
        },
      ],
    },
  },
}
