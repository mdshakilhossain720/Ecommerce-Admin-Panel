import {
  IconAlertTriangle,
  IconPackage,
  IconPackageOff,
  IconStar,
} from '@tabler/icons-react'
import { num } from '@/lib/format'
import * as m from '../data/mock'
import { ProductForm } from '../pages/product-form'
import { c, money, rows, type SectionRegistry } from './helpers'

const productColumns = [
  c('name', 'Product', 'product'),
  c('category', 'Category', 'text', { hideOnMobile: true }),
  c('brand', 'Brand', 'text', { hideOnMobile: true }),
  money('price', 'Price'),
  c('stock', 'Stock', 'number', { align: 'right' }),
  c('stockStatus', 'Inventory', 'status'),
  c('status', 'Status', 'status'),
]

const productFields = [
  { name: 'name', label: 'Product name', required: true, full: true },
  { name: 'sku', label: 'SKU', required: true },
  {
    name: 'category',
    label: 'Category',
    type: 'select' as const,
    options: Object.keys(m.categoryTree),
  },
  {
    name: 'price',
    label: 'Regular price',
    type: 'money' as const,
    required: true,
  },
  { name: 'stock', label: 'Stock quantity', type: 'number' as const },
  {
    name: 'status',
    label: 'Status',
    type: 'select' as const,
    options: ['Active', 'Draft', 'Archived'],
  },
]

const lowStock = m.products.filter((p) => p.stockStatus === 'Low Stock').length
const outOfStock = m.products.filter(
  (p) => p.stockStatus === 'Out of Stock'
).length

export const catalog: SectionRegistry = {
  products: {
    kind: 'table',
    title: 'All Products',
    description: 'Manage your catalog: pricing, stock, status and visibility.',
    stats: [
      {
        title: 'Total Products',
        value: num(m.products.length),
        icon: IconPackage,
        change: 4.1,
        caption: 'vs last month',
      },
      {
        title: 'Active',
        value: num(m.products.filter((p) => p.status === 'Active').length),
        icon: IconStar,
        tone: 'success',
      },
      {
        title: 'Low Stock',
        value: num(lowStock),
        icon: IconAlertTriangle,
        tone: 'warning',
      },
      {
        title: 'Out of Stock',
        value: num(outOfStock),
        icon: IconPackageOff,
        tone: 'danger',
      },
    ],
    rows: rows(m.products),
    columns: productColumns,
    searchKeys: ['name', 'sku', 'brand', 'barcode'],
    filters: [
      { key: 'category', label: 'Category' },
      { key: 'status', label: 'Status' },
      { key: 'stockStatus', label: 'Stock' },
    ],
    form: { entity: 'Product', fields: productFields },
    rowHref: (r) => `/catalog/new?id=${r.id}`,
  },
  new: {
    kind: 'custom',
    title: 'Add New Product',
    description:
      'Create a product with images, pricing, inventory, variants and SEO.',
    component: ProductForm,
  },
  categories: {
    kind: 'table',
    title: 'Categories',
    description:
      'Top-level catalog structure shown in the storefront navigation.',
    rows: rows(m.categories),
    columns: [
      c('order', 'Sort', 'number'),
      c('name', 'Category', 'strong'),
      c('slug', 'Slug', 'mono', { hideOnMobile: true }),
      c('subcategories', 'Subcategories', 'number', { align: 'right' }),
      c('products', 'Products', 'number', { align: 'right' }),
      c('featured', 'Featured', 'bool'),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['name', 'slug'],
    form: {
      entity: 'Category',
      fields: [
        { name: 'name', label: 'Name', required: true },
        { name: 'slug', label: 'Slug', required: true },
        { name: 'image', label: 'Category image', type: 'file', full: true },
        { name: 'featured', label: 'Show on homepage', type: 'switch' },
        {
          name: 'status',
          label: 'Status',
          type: 'select',
          options: ['Active', 'Inactive'],
        },
      ],
    },
  },
  subcategories: {
    kind: 'table',
    title: 'Subcategories',
    description: 'Second-level groupings inside each category.',
    rows: rows(m.subcategories),
    columns: [
      c('name', 'Subcategory', 'strong'),
      c('parent', 'Parent category'),
      c('products', 'Products', 'number', { align: 'right' }),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['name', 'parent'],
    filters: [{ key: 'parent', label: 'Parent' }],
    form: {
      entity: 'Subcategory',
      fields: [
        { name: 'name', label: 'Name', required: true },
        {
          name: 'parent',
          label: 'Parent category',
          type: 'select',
          options: Object.keys(m.categoryTree),
          required: true,
        },
        {
          name: 'status',
          label: 'Status',
          type: 'select',
          options: ['Active', 'Inactive'],
        },
      ],
    },
  },
  brands: {
    kind: 'table',
    title: 'Brands',
    description: 'Manufacturers and labels you sell.',
    rows: rows(m.brands),
    columns: [
      c('name', 'Brand', 'product'),
      c('slug', 'Slug', 'mono', { hideOnMobile: true }),
      c('country', 'Origin'),
      c('products', 'Products', 'number', { align: 'right' }),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['name'],
    filters: [{ key: 'status', label: 'Status' }],
    form: {
      entity: 'Brand',
      fields: [
        { name: 'name', label: 'Brand name', required: true },
        { name: 'country', label: 'Country of origin' },
        { name: 'logo', label: 'Logo', type: 'file', full: true },
        {
          name: 'status',
          label: 'Status',
          type: 'select',
          options: ['Active', 'Inactive'],
        },
      ],
    },
  },
  attributes: {
    kind: 'table',
    title: 'Product Attributes',
    description:
      'Reusable options such as size, colour, storage and weight used to build variants.',
    rows: rows(m.attributes),
    columns: [
      c('name', 'Attribute', 'strong'),
      c('type', 'Display type'),
      c('values', 'Values'),
      c('products', 'Used by', 'number', { align: 'right' }),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['name', 'values'],
    form: {
      entity: 'Attribute',
      fields: [
        { name: 'name', label: 'Attribute name', required: true },
        {
          name: 'type',
          label: 'Display type',
          type: 'select',
          options: ['Button', 'Swatch', 'Dropdown'],
        },
        {
          name: 'values',
          label: 'Values (comma separated)',
          type: 'textarea',
          required: true,
        },
      ],
    },
  },
  variants: {
    kind: 'table',
    title: 'Product Variants',
    description:
      'Every sellable combination with its own SKU, price and stock.',
    rows: rows(m.variants),
    columns: [
      c('product', 'Product', 'strong'),
      c('variant', 'Variant'),
      c('sku', 'Variant SKU', 'mono'),
      money('price', 'Price'),
      c('stock', 'Stock', 'number', { align: 'right' }),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['product', 'variant', 'sku'],
    filters: [{ key: 'product', label: 'Product' }],
    form: {
      entity: 'Variant',
      fields: [
        {
          name: 'product',
          label: 'Product',
          type: 'select',
          options: m.products.map((p) => p.name),
          required: true,
          full: true,
        },
        { name: 'variant', label: 'Variant (e.g. M / Navy)', required: true },
        { name: 'sku', label: 'Variant SKU', required: true },
        { name: 'price', label: 'Price', type: 'money', required: true },
        {
          name: 'stock',
          label: 'Opening stock',
          type: 'number',
          help: 'Recorded as a Stock In movement.',
        },
      ],
    },
  },
  reviews: {
    kind: 'table',
    title: 'Product Reviews',
    description:
      'Moderate customer reviews before they appear on the storefront.',
    rows: rows(m.reviews),
    columns: [
      c('product', 'Product', 'strong'),
      c('customer', 'Customer', 'person', { hideOnMobile: true }),
      c('rating', 'Rating', 'rating'),
      c('comment', 'Review', 'text', { hideOnMobile: true }),
      c('date', 'Date', 'date', { hideOnMobile: true }),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['product', 'customer', 'comment'],
    filters: [
      { key: 'status', label: 'Status' },
      { key: 'rating', label: 'Rating' },
    ],
    tabsKey: 'status',
    rowAction: { label: 'Publish review', toast: 'Review published' },
  },
  collections: {
    kind: 'table',
    title: 'Product Collections',
    description:
      'Curated or rule-based groups of products for campaigns and landing pages.',
    rows: rows(m.collections),
    columns: [
      c('name', 'Collection', 'strong'),
      c('type', 'Type', 'status'),
      c('products', 'Products', 'number', { align: 'right' }),
      c('updated', 'Updated', 'date'),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['name'],
    form: {
      entity: 'Collection',
      fields: [
        { name: 'name', label: 'Name', required: true },
        {
          name: 'type',
          label: 'Type',
          type: 'select',
          options: ['Manual', 'Automatic'],
        },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'image', label: 'Cover image', type: 'file', full: true },
      ],
    },
  },
  featured: {
    kind: 'table',
    title: 'Featured Products',
    description:
      'Products highlighted on the homepage and in recommendation slots.',
    rows: rows(m.products.filter((p) => p.featured)),
    columns: [
      c('name', 'Product', 'product'),
      c('category', 'Category'),
      money('price', 'Price'),
      c('sold', 'Units sold', 'number', { align: 'right' }),
      c('rating', 'Rating', 'rating'),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['name', 'sku'],
    rowAction: {
      label: 'Remove from featured',
      toast: 'Removed from featured',
    },
  },
  'import-export': {
    kind: 'table',
    title: 'Product Import / Export',
    description:
      'Bulk-update the catalog with CSV/XLSX files. Rows with errors are skipped and reported.',
    stats: [
      {
        title: 'Jobs this month',
        value: num(m.importJobs.length),
        icon: IconPackage,
      },
      {
        title: 'Rows processed',
        value: num(m.importJobs.reduce((s, j) => s + j.rows, 0)),
        icon: IconPackage,
      },
      {
        title: 'Rows with errors',
        value: num(m.importJobs.reduce((s, j) => s + j.errors, 0)),
        icon: IconAlertTriangle,
        tone: 'warning',
      },
    ],
    rows: rows(m.importJobs),
    columns: [
      c('id', 'Job', 'mono'),
      c('file', 'File', 'strong'),
      c('type', 'Type', 'status'),
      c('rows', 'Rows', 'number', { align: 'right' }),
      c('errors', 'Errors', 'number', { align: 'right' }),
      c('user', 'By', 'text', { hideOnMobile: true }),
      c('date', 'Date', 'date'),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['file', 'id'],
    filters: [{ key: 'type', label: 'Type' }],
    form: {
      entity: 'Import',
      fields: [
        {
          name: 'file',
          label: 'File (CSV or XLSX)',
          type: 'file',
          required: true,
          full: true,
          placeholder: 'Use the template: name, sku, price, stock, category',
        },
        {
          name: 'type',
          label: 'Mode',
          type: 'select',
          options: ['Import', 'Export'],
        },
        {
          name: 'updateExisting',
          label: 'Update existing SKUs',
          type: 'switch',
          defaultValue: true,
        },
      ],
    },
  },
}
