/* Deterministic demo data for every admin module. UI only — in production
   each collection below is replaced by its API endpoint. */
import { faker } from '@faker-js/faker'

faker.seed(2026)
faker.setDefaultRefDate('2026-11-23T10:00:00Z')

const pick = <T>(arr: readonly T[]) => faker.helpers.arrayElement(arr)
const int = (min: number, max: number) => faker.number.int({ min, max })
const recent = (days = 90) => faker.date.recent({ days }).toISOString()
const soon = (days = 60) => faker.date.soon({ days }).toISOString()
const pad = (n: number, len = 4) => String(n).padStart(len, '0')
const round = (n: number, step = 10) => Math.round(n / step) * step

/* ---------------------------------------------------------------- Catalog */

export const categoryTree = {
  Electronics: ['Audio', 'Smartphones', 'Accessories', 'Laptops'],
  Wearables: ['Smart Watches', 'Fitness Bands'],
  'Home & Kitchen': ['Appliances', 'Cookware', 'Decor'],
  Fashion: ['Men', 'Women', 'Kids'],
  Beauty: ['Skincare', 'Fragrance'],
  Sports: ['Fitness', 'Outdoor'],
} as const

export const brands = [
  'Aurora',
  'Nexa',
  'Lumen',
  'Kairo',
  'Vela',
  'Orbit',
  'Sora',
  'Halden',
  'Miro',
  'Tessa',
  'Zenith',
  'Pulse',
].map((name, i) => ({
  id: `BR-${pad(i + 1, 3)}`,
  name,
  slug: name.toLowerCase(),
  products: int(4, 38),
  country: pick(['Bangladesh', 'China', 'Japan', 'Korea', 'India', 'USA']),
  status: i % 7 === 6 ? 'Inactive' : 'Active',
}))

const productNames: Record<string, string[]> = {
  Audio: [
    'Wireless Earbuds Pro',
    'Studio Headphones X',
    'Bluetooth Speaker Mini',
    'Soundbar 2.1',
  ],
  Smartphones: ['Nova Phone 12', 'Nova Phone 12 Lite', 'Orbit S5'],
  Accessories: [
    'Gaming Mouse RGB',
    'Mechanical Keyboard',
    'USB-C Hub 7-in-1',
    '65W GaN Charger',
    'Power Bank 20000mAh',
  ],
  Laptops: ['UltraBook 14', 'Creator Pro 16'],
  'Smart Watches': ['Smart Fitness Watch', 'Classic Smartwatch 2'],
  'Fitness Bands': ['Pulse Band 4', 'Pulse Band Lite'],
  Appliances: ['Portable Blender', 'Air Fryer 5L', 'Electric Kettle'],
  Cookware: ['Non-stick Pan Set', 'Cast Iron Skillet'],
  Decor: ['Minimal Desk Lamp', 'Ceramic Vase Set', 'Linen Cushion Cover'],
  Men: ['Oxford Cotton Shirt', 'Slim Chino Pants', 'Leather Belt'],
  Women: ['Jamdani Saree', 'Linen Kurti', 'Silk Scarf'],
  Kids: ['Kids Hoodie', 'Kids Sneakers'],
  Skincare: ['Vitamin C Serum', 'Daily Sunscreen SPF50', 'Hydrating Cleanser'],
  Fragrance: ['Oud Attar 12ml', 'Rose Eau de Parfum'],
  Fitness: ['Yoga Mat Pro', 'Adjustable Dumbbells', 'Resistance Bands'],
  Outdoor: ['Trekking Backpack 40L', 'Insulated Bottle 1L'],
}

export const warehouses = [
  {
    id: 'WH-01',
    name: 'Dhaka Central',
    code: 'DHK',
    city: 'Dhaka',
    manager: 'Rafiq Ahmed',
    capacity: 12000,
    used: 8640,
    status: 'Active',
  },
  {
    id: 'WH-02',
    name: 'Chattogram Port',
    code: 'CTG',
    city: 'Chattogram',
    manager: 'Nusrat Jahan',
    capacity: 8000,
    used: 5120,
    status: 'Active',
  },
  {
    id: 'WH-03',
    name: 'Sylhet Hub',
    code: 'SYL',
    city: 'Sylhet',
    manager: 'Tanvir Hasan',
    capacity: 3000,
    used: 1310,
    status: 'Active',
  },
  {
    id: 'WH-04',
    name: 'Khulna Depot',
    code: 'KHL',
    city: 'Khulna',
    manager: 'Mitu Akter',
    capacity: 2500,
    used: 420,
    status: 'Maintenance',
  },
]

let productSeq = 0
export const products = Object.entries(categoryTree).flatMap(
  ([category, subs]) =>
    subs.flatMap((sub) =>
      (productNames[sub] ?? []).map((name) => {
        productSeq++
        const price = round(faker.number.int({ min: 350, max: 18000 }), 10)
        const onSale = productSeq % 3 === 0
        const stock =
          productSeq % 9 === 0
            ? 0
            : productSeq % 5 === 0
              ? int(1, 9)
              : int(14, 320)
        const minStock = pick([10, 15, 20, 25])
        return {
          id: `P-${1000 + productSeq}`,
          name,
          slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          sku: `${category.slice(0, 3).toUpperCase()}-${pad(productSeq * 7, 5)}`,
          barcode: faker.string.numeric(13),
          category,
          subcategory: sub,
          brand: pick(brands).name,
          price,
          salePrice: onSale ? round(price * 0.85, 10) : null,
          cost: round(price * faker.number.float({ min: 0.48, max: 0.66 }), 10),
          stock,
          minStock,
          reserved: Math.min(stock, int(0, 12)),
          status:
            productSeq % 11 === 0
              ? 'Draft'
              : productSeq % 17 === 0
                ? 'Archived'
                : 'Active',
          stockStatus:
            stock === 0
              ? 'Out of Stock'
              : stock <= minStock
                ? 'Low Stock'
                : 'In Stock',
          featured: productSeq % 4 === 0,
          rating: faker.number.float({ min: 3.6, max: 5, fractionDigits: 1 }),
          reviews: int(4, 420),
          sold: int(12, 980),
          hue: (productSeq * 47) % 360,
          tags: faker.helpers.arrayElements(
            ['new', 'bestseller', 'eco', 'gift', 'limited', 'trending'],
            int(1, 3)
          ),
          createdAt: faker.date.past({ years: 1 }).toISOString(),
        }
      })
    )
)
export type Product = (typeof products)[number]

export const categories = Object.entries(categoryTree).map(
  ([name, subs], i) => ({
    id: `CAT-${pad(i + 1, 2)}`,
    name,
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    subcategories: subs.length,
    products: products.filter((p) => p.category === name).length,
    status: 'Active',
    featured: i < 4,
    order: i + 1,
  })
)

export const subcategories = Object.entries(categoryTree).flatMap(
  ([parent, subs]) =>
    subs.map((name, i) => ({
      id: `SUB-${parent.slice(0, 2).toUpperCase()}${i + 1}`,
      name,
      parent,
      products: products.filter((p) => p.subcategory === name).length,
      status: 'Active',
    }))
)

export const attributes = [
  {
    id: 'AT-1',
    name: 'Size',
    type: 'Button',
    values: 'XS, S, M, L, XL, XXL',
    products: 14,
    status: 'Active',
  },
  {
    id: 'AT-2',
    name: 'Color',
    type: 'Swatch',
    values: 'Black, White, Navy, Beige, Olive, Red',
    products: 31,
    status: 'Active',
  },
  {
    id: 'AT-3',
    name: 'Storage',
    type: 'Dropdown',
    values: '64GB, 128GB, 256GB, 512GB',
    products: 5,
    status: 'Active',
  },
  {
    id: 'AT-4',
    name: 'Weight',
    type: 'Dropdown',
    values: '250g, 500g, 1kg, 2kg',
    products: 6,
    status: 'Active',
  },
  {
    id: 'AT-5',
    name: 'Material',
    type: 'Dropdown',
    values: 'Cotton, Linen, Silk, Leather, Steel',
    products: 11,
    status: 'Active',
  },
  {
    id: 'AT-6',
    name: 'Volume',
    type: 'Dropdown',
    values: '12ml, 30ml, 50ml, 100ml',
    products: 4,
    status: 'Inactive',
  },
]

export const variants = products
  .filter((_, i) => i % 3 === 0)
  .flatMap((p) => {
    const opts = /Phone/.test(p.name)
      ? ['128GB / Black', '256GB / Black', '256GB / Silver']
      : /Shirt|Pants|Kurti|Hoodie/.test(p.name)
        ? ['S / Navy', 'M / Navy', 'L / Beige', 'XL / Beige']
        : ['Black', 'White']
    return opts.map((v, i) => ({
      id: `${p.id}-V${i + 1}`,
      product: p.name,
      variant: v,
      sku: `${p.sku}-${i + 1}`,
      price: p.price + i * round(p.price * 0.08),
      stock: int(0, 80),
      status: 'Active',
    }))
  })

const customerNames = Array.from({ length: 80 }, () => faker.person.fullName())
const cities = [
  'Dhaka',
  'Chattogram',
  'Sylhet',
  'Rajshahi',
  'Khulna',
  'Barishal',
  'Rangpur',
  'Mymensingh',
  'Gazipur',
  'Narayanganj',
]

export const reviews = Array.from({ length: 48 }, (_, i) => {
  const p = pick(products)
  const rating = faker.helpers.weightedArrayElement([
    { value: 5, weight: 5 },
    { value: 4, weight: 3 },
    { value: 3, weight: 1 },
    { value: 2, weight: 0.6 },
    { value: 1, weight: 0.4 },
  ])
  return {
    id: `RV-${pad(i + 1)}`,
    product: p.name,
    customer: pick(customerNames),
    rating,
    comment: pick([
      'Great quality, exactly as described.',
      'Fast delivery and well packed.',
      'Good value for the price.',
      'Size runs slightly small.',
      'Battery life could be better.',
      'Absolutely love it, will buy again!',
      'Colour differs a little from the photos.',
    ]),
    status: i % 6 === 0 ? 'Pending' : i % 13 === 0 ? 'Hidden' : 'Published',
    date: recent(60),
  }
})

export const collections = [
  ['Eid Collection', 'Manual', 24],
  ['Winter Essentials', 'Automatic', 31],
  ['Gifts Under ৳2,000', 'Automatic', 46],
  ['Work From Home', 'Manual', 18],
  ['New Arrivals', 'Automatic', 40],
  ['Pohela Boishakh Edit', 'Manual', 22],
].map(([name, type, count], i) => ({
  id: `COL-${i + 1}`,
  name: name as string,
  type: type as string,
  products: count as number,
  status: i === 5 ? 'Scheduled' : 'Active',
  updated: recent(30),
}))

export const importJobs = Array.from({ length: 10 }, (_, i) => ({
  id: `JOB-${pad(240 + i)}`,
  file: pick([
    'products_nov.csv',
    'price_update.xlsx',
    'stock_sync.csv',
    'catalog_export.xlsx',
    'new_arrivals.csv',
  ]),
  type: i % 3 === 0 ? 'Export' : 'Import',
  rows: int(20, 1600),
  errors: i % 4 === 0 ? int(1, 18) : 0,
  status:
    i === 0
      ? 'Processing'
      : i % 4 === 0
        ? 'Completed with errors'
        : 'Completed',
  user: pick(['Ayesha Rahman', 'Rafiq Ahmed', 'Nusrat Jahan']),
  date: recent(45),
}))

/* -------------------------------------------------------------- Customers */

export const customerGroups = [
  {
    id: 'CG-1',
    name: 'Retail',
    discount: 0,
    customers: 0,
    description: 'Default group for new sign-ups',
    status: 'Active',
  },
  {
    id: 'CG-2',
    name: 'VIP',
    discount: 10,
    customers: 0,
    description: 'Lifetime spend above ৳1,00,000',
    status: 'Active',
  },
  {
    id: 'CG-3',
    name: 'Wholesale',
    discount: 15,
    customers: 0,
    description: 'Bulk B2B buyers',
    status: 'Active',
  },
  {
    id: 'CG-4',
    name: 'Staff',
    discount: 20,
    customers: 0,
    description: 'Employee purchases',
    status: 'Active',
  },
]

export const customers = customerNames.map((name, i) => {
  const orders = int(0, 34)
  const group =
    i % 9 === 0
      ? 'VIP'
      : i % 13 === 0
        ? 'Wholesale'
        : i % 29 === 0
          ? 'Staff'
          : 'Retail'
  return {
    id: `C-${pad(5000 + i)}`,
    name,
    email: faker.internet
      .email({ firstName: name.split(' ')[0], lastName: name.split(' ')[1] })
      .toLowerCase(),
    phone: `+8801${int(3, 9)}${faker.string.numeric(8)}`,
    group,
    city: pick(cities),
    orders,
    spent: orders * int(1400, 6200),
    status: i % 15 === 0 ? 'Blocked' : orders === 0 ? 'Inactive' : 'Active',
    joined: faker.date.past({ years: 2 }).toISOString(),
    lastOrder: orders ? recent(120) : null,
  }
})
export type Customer = (typeof customers)[number]
customerGroups.forEach(
  (g) => (g.customers = customers.filter((c) => c.group === g.name).length)
)

export const addresses = customers.slice(0, 40).flatMap((c, i) =>
  (i % 3 === 0 ? ['Shipping', 'Billing'] : ['Shipping']).map((type, j) => ({
    id: `AD-${pad(i * 2 + j + 1)}`,
    customer: c.name,
    type,
    address: `${faker.location.buildingNumber()} ${faker.location.street()}`,
    area: pick([
      'Gulshan',
      'Dhanmondi',
      'Mirpur',
      'Uttara',
      'Banani',
      'Agrabad',
      'Zindabazar',
      'Mohammadpur',
    ]),
    city: c.city,
    phone: c.phone,
    default: j === 0,
  }))
)

/* ----------------------------------------------------------------- Orders */

export const orderStatuses = [
  'Pending',
  'Confirmed',
  'Processing',
  'Ready to Ship',
  'Shipped',
  'Delivered',
  'Cancelled',
  'Returned',
] as const
export const paymentMethods = [
  'Cash on Delivery',
  'bKash',
  'Nagad',
  'Rocket',
  'SSLCommerz',
  'Stripe',
  'PayPal',
] as const
export const couriers = ['Pathao', 'Steadfast', 'REDX', 'Paperfly'] as const

export const orders = Array.from({ length: 140 }, (_, i) => {
  const customer = customers[(i * 7) % customers.length]
  const lines = faker.helpers
    .arrayElements(
      products.filter((p) => p.status === 'Active'),
      int(1, 4)
    )
    .map((p) => {
      const qty = int(1, 3)
      const unit = p.salePrice ?? p.price
      return {
        productId: p.id,
        name: p.name,
        sku: p.sku,
        variant: /Phone/.test(p.name)
          ? '128GB / Black'
          : /Shirt|Pants|Kurti|Hoodie|Sneakers/.test(p.name)
            ? pick(['M / Navy', 'L / Beige'])
            : /Saree|Scarf|Belt|Attar|Parfum/.test(p.name)
              ? 'One size'
              : 'Standard',
        qty,
        price: unit,
        total: qty * unit,
        hue: p.hue,
      }
    })
  const subtotal = lines.reduce((s, l) => s + l.total, 0)
  const discount = i % 4 === 0 ? round(subtotal * 0.1) : 0
  const shipping = customer.city === 'Dhaka' ? 60 : 120
  const tax = Math.round((subtotal - discount) * 0.05)
  const status =
    i < 6
      ? 'Pending'
      : (faker.helpers.weightedArrayElement([
          { value: 'Pending', weight: 2 },
          { value: 'Confirmed', weight: 2 },
          { value: 'Processing', weight: 2 },
          { value: 'Ready to Ship', weight: 1.5 },
          { value: 'Shipped', weight: 2 },
          { value: 'Delivered', weight: 6 },
          { value: 'Cancelled', weight: 1 },
          { value: 'Returned', weight: 0.6 },
        ]) as (typeof orderStatuses)[number])
  const method = faker.helpers.weightedArrayElement([
    { value: 'Cash on Delivery', weight: 5 },
    { value: 'bKash', weight: 3 },
    { value: 'Nagad', weight: 1.5 },
    { value: 'Rocket', weight: 0.5 },
    { value: 'SSLCommerz', weight: 1.2 },
    { value: 'Stripe', weight: 0.4 },
    { value: 'PayPal', weight: 0.2 },
  ]) as (typeof paymentMethods)[number]
  const paid =
    status === 'Delivered' ||
    (method !== 'Cash on Delivery' &&
      !['Cancelled', 'Pending'].includes(status))
  return {
    id: `ORD-${2100 - i}`,
    customer: customer.name,
    customerId: customer.id,
    email: customer.email,
    phone: customer.phone,
    city: customer.city,
    items: lines.reduce((s, l) => s + l.qty, 0),
    lines,
    subtotal,
    discount,
    shipping,
    tax,
    total: subtotal - discount + shipping + tax,
    method,
    paymentStatus:
      status === 'Returned'
        ? 'Refunded'
        : paid
          ? 'Paid'
          : status === 'Cancelled'
            ? 'Voided'
            : 'Unpaid',
    status,
    courier: ['Shipped', 'Delivered', 'Returned'].includes(status)
      ? pick(couriers)
      : null,
    tracking: ['Shipped', 'Delivered', 'Returned'].includes(status)
      ? `TRK${faker.string.numeric(9)}`
      : null,
    date: faker.date.recent({ days: i < 10 ? 2 : 60 }).toISOString(),
    channel: pick(['Website', 'Website', 'Mobile App', 'Manual']),
  }
}).sort((a, b) => (a.date < b.date ? 1 : -1))
export type Order = (typeof orders)[number]

/* --------------------------------------------------------------- Inventory */

export const stockList = products.flatMap((p, i) =>
  [warehouses[0], warehouses[1 + (i % 3)]]
    .slice(0, i % 2 === 0 ? 2 : 1)
    .map((w, j) => {
      const available = j === 0 ? p.stock : int(0, 60)
      return {
        id: `${p.id}-${w.code}`,
        product: p.name,
        sku: p.sku,
        warehouse: w.name,
        available,
        reserved: j === 0 ? p.reserved : int(0, 4),
        minStock: p.minStock,
        value: available * p.cost,
        status:
          available === 0
            ? 'Out of Stock'
            : available <= p.minStock
              ? 'Low Stock'
              : 'In Stock',
      }
    })
)

const movementTypes = [
  'Stock In',
  'Stock Out',
  'Transfer',
  'Adjustment',
  'Sale',
  'Return',
] as const
export const stockMovements = Array.from({ length: 90 }, (_, i) => {
  const type = movementTypes[i % movementTypes.length]
  const p = pick(products)
  const qty = int(1, 60)
  const before = int(qty, 300)
  const signed = ['Stock Out', 'Sale'].includes(type)
    ? -qty
    : type === 'Adjustment'
      ? pick([-1, 1]) * int(1, 6)
      : qty
  return {
    id: `MV-${pad(8800 - i)}`,
    type,
    reference:
      type === 'Stock In'
        ? `PO-${pad(int(300, 340))}`
        : type === 'Sale'
          ? `ORD-${int(1960, 2100)}`
          : type === 'Return'
            ? `RMA-${int(400, 430)}`
            : type === 'Transfer'
              ? `TR-${pad(int(50, 80), 3)}`
              : `ADJ-${pad(int(10, 40), 3)}`,
    product: p.name,
    sku: p.sku,
    warehouse:
      type === 'Transfer'
        ? 'Dhaka Central → Sylhet Hub'
        : pick(warehouses).name,
    qty: signed,
    before,
    after: before + signed,
    user: pick(['Rafiq Ahmed', 'Nusrat Jahan', 'Tanvir Hasan', 'System']),
    note:
      type === 'Adjustment'
        ? pick([
            'Damaged in storage',
            'Cycle count correction',
            'Found during audit',
          ])
        : '',
    date: recent(45),
  }
}).sort((a, b) => (a.date < b.date ? 1 : -1))

export const transfers = stockMovements
  .filter((m) => m.type === 'Transfer')
  .map((m, i) => ({
    id: `TR-${pad(80 - i, 3)}`,
    product: m.product,
    from: 'Dhaka Central',
    to: pick(['Sylhet Hub', 'Chattogram Port', 'Khulna Depot']),
    qty: Math.abs(m.qty),
    status: i === 0 ? 'In Transit' : i === 1 ? 'Draft' : 'Completed',
    user: m.user,
    date: m.date,
  }))

/* ---------------------------------------------------------------- Purchase */

export const suppliers = Array.from({ length: 16 }, (_, i) => {
  const company = faker.company.name()
  return {
    id: `SUP-${pad(i + 1, 3)}`,
    name: faker.person.fullName(),
    company,
    email: `sales@${company
      .toLowerCase()
      .replace(/[^a-z]/g, '')
      .slice(0, 12)}.com`,
    phone: `+8801${int(3, 9)}${faker.string.numeric(8)}`,
    city: pick([
      'Dhaka',
      'Chattogram',
      'Shenzhen',
      'Guangzhou',
      'Kolkata',
      'Narayanganj',
    ]),
    purchases: int(2, 40),
    balance: i % 3 === 0 ? int(5, 120) * 1000 : 0,
    status: i % 7 === 6 ? 'Inactive' : 'Active',
  }
})

const _poStatuses = [
  'Draft',
  'Ordered',
  'Partially Received',
  'Received',
  'Cancelled',
] as const
export const purchaseOrders = Array.from({ length: 42 }, (_, i) => {
  const s = suppliers[i % suppliers.length]
  const items = int(2, 12)
  const subtotal = round(items * int(4000, 40000), 100)
  const discount = i % 5 === 0 ? round(subtotal * 0.04, 10) : 0
  const tax = Math.round((subtotal - discount) * 0.05)
  const status =
    i < 3
      ? pick(['Draft', 'Ordered'])
      : (faker.helpers.weightedArrayElement([
          { value: 'Draft', weight: 1 },
          { value: 'Ordered', weight: 2 },
          { value: 'Partially Received', weight: 1.5 },
          { value: 'Received', weight: 5 },
          { value: 'Cancelled', weight: 0.6 },
        ]) as (typeof _poStatuses)[number])
  return {
    id: `PO-${pad(340 - i)}`,
    supplier: s.company,
    warehouse: pick(warehouses.slice(0, 3)).name,
    items,
    subtotal,
    discount,
    tax,
    total: subtotal - discount + tax,
    paymentStatus:
      status === 'Received'
        ? pick(['Paid', 'Paid', 'Partial'])
        : status === 'Cancelled'
          ? 'Voided'
          : pick(['Unpaid', 'Partial']),
    status,
    date: recent(90),
    expected: soon(20),
  }
}).sort((a, b) => (a.date < b.date ? 1 : -1))

export const purchaseReturns = purchaseOrders
  .filter((p) => p.status === 'Received')
  .slice(0, 9)
  .map((p, i) => ({
    id: `PR-${pad(60 - i, 3)}`,
    po: p.id,
    supplier: p.supplier,
    items: int(1, 6),
    amount: round(p.total * 0.06, 10),
    reason: pick([
      'Damaged on arrival',
      'Wrong item',
      'Quality issue',
      'Excess quantity',
    ]),
    status: pick(['Requested', 'Approved', 'Credited']),
    date: recent(40),
  }))

/* ---------------------------------------------------------------- Shipping */

export const shippingZones = [
  {
    id: 'Z-1',
    name: 'Inside Dhaka',
    regions: 'Dhaka City',
    methods: 3,
    rate: 60,
    status: 'Active',
  },
  {
    id: 'Z-2',
    name: 'Dhaka Suburbs',
    regions: 'Gazipur, Savar, Narayanganj',
    methods: 2,
    rate: 90,
    status: 'Active',
  },
  {
    id: 'Z-3',
    name: 'Outside Dhaka',
    regions: '62 districts',
    methods: 2,
    rate: 120,
    status: 'Active',
  },
  {
    id: 'Z-4',
    name: 'Chattogram Metro',
    regions: 'Chattogram City',
    methods: 2,
    rate: 100,
    status: 'Active',
  },
  {
    id: 'Z-5',
    name: 'International',
    regions: 'India, UAE, KSA',
    methods: 1,
    rate: 2800,
    status: 'Inactive',
  },
]

export const shippingMethods = [
  {
    id: 'SM-1',
    name: 'Standard Delivery',
    eta: '2–4 days',
    zones: 4,
    fee: 'Zone rate',
    status: 'Active',
  },
  {
    id: 'SM-2',
    name: 'Express (Same Day)',
    eta: 'Same day',
    zones: 1,
    fee: '৳150 flat',
    status: 'Active',
  },
  {
    id: 'SM-3',
    name: 'Free Shipping',
    eta: '3–5 days',
    zones: 4,
    fee: 'Orders over ৳3,000',
    status: 'Active',
  },
  {
    id: 'SM-4',
    name: 'Store Pickup',
    eta: 'Next day',
    zones: 1,
    fee: 'Free',
    status: 'Active',
  },
  {
    id: 'SM-5',
    name: 'International Air',
    eta: '7–12 days',
    zones: 1,
    fee: 'Weight based',
    status: 'Inactive',
  },
]

export const shippingRates = shippingZones.flatMap((z) =>
  ['0–1 kg', '1–3 kg', '3–5 kg'].map((w, i) => ({
    id: `${z.id}-R${i + 1}`,
    zone: z.name,
    weight: w,
    rate: z.rate + i * (z.rate > 1000 ? 900 : 30),
    cod: z.rate > 1000 ? 'N/A' : '1%',
    status: z.status,
  }))
)

export const courierList = [
  {
    id: 'CR-1',
    name: 'Pathao',
    type: 'API',
    coverage: '64 districts',
    shipments: 0,
    success: 94.2,
    avgDays: 1.8,
    status: 'Connected',
  },
  {
    id: 'CR-2',
    name: 'Steadfast',
    type: 'API',
    coverage: '64 districts',
    shipments: 0,
    success: 92.6,
    avgDays: 2.3,
    status: 'Connected',
  },
  {
    id: 'CR-3',
    name: 'REDX',
    type: 'API',
    coverage: '64 districts',
    shipments: 0,
    success: 91.1,
    avgDays: 2.6,
    status: 'Connected',
  },
  {
    id: 'CR-4',
    name: 'Paperfly',
    type: 'API',
    coverage: '60 districts',
    shipments: 0,
    success: 89.4,
    avgDays: 2.9,
    status: 'Not connected',
  },
  {
    id: 'CR-5',
    name: 'Own Riders',
    type: 'Manual',
    coverage: 'Dhaka City',
    shipments: 0,
    success: 97.1,
    avgDays: 0.6,
    status: 'Active',
  },
]

const _shipStatuses = [
  'Pickup Pending',
  'Picked Up',
  'In Transit',
  'Out for Delivery',
  'Delivered',
  'Failed',
  'Returned',
] as const
export const shipments = orders
  .filter((o) =>
    ['Ready to Ship', 'Shipped', 'Delivered', 'Returned'].includes(o.status)
  )
  .map((o, i) => {
    const status: (typeof _shipStatuses)[number] =
      o.status === 'Ready to Ship'
        ? 'Pickup Pending'
        : o.status === 'Delivered'
          ? 'Delivered'
          : o.status === 'Returned'
            ? 'Returned'
            : pick(['Picked Up', 'In Transit', 'Out for Delivery', 'Failed'])
    return {
      id: `SHP-${pad(7700 - i)}`,
      order: o.id,
      customer: o.customer,
      city: o.city,
      courier: o.courier ?? pick(couriers),
      tracking: o.tracking ?? `TRK${faker.string.numeric(9)}`,
      cod: o.method === 'Cash on Delivery' ? o.total : 0,
      charge: o.shipping,
      attempts:
        status === 'Failed' ? int(1, 3) : status === 'Delivered' ? 1 : 0,
      status,
      failReason:
        status === 'Failed'
          ? pick([
              'Customer unreachable',
              'Wrong address',
              'Customer refused',
              'Rescheduled by customer',
            ])
          : '',
      date: o.date,
    }
  })
courierList.forEach(
  (c) =>
    (c.shipments =
      shipments.filter((s) => s.courier === c.name).length || int(20, 60))
)

/* ---------------------------------------------------------------- Payments */

export const transactions = orders
  .filter((o) => o.paymentStatus !== 'Voided')
  .map((o, i) => {
    const gatewayFee =
      o.method === 'Cash on Delivery'
        ? 0
        : Math.round(
            o.total *
              (o.method === 'Stripe' || o.method === 'PayPal' ? 0.029 : 0.0185)
          )
    const status =
      o.paymentStatus === 'Refunded'
        ? 'Refunded'
        : o.paymentStatus === 'Paid'
          ? 'Verified'
          : o.method === 'Cash on Delivery'
            ? 'Awaiting Collection'
            : i % 5 === 0
              ? 'Failed'
              : 'Pending Verification'
    return {
      id: `TXN-${faker.string.alphanumeric({ length: 10, casing: 'upper' })}`,
      order: o.id,
      customer: o.customer,
      method: o.method,
      amount: o.total,
      fee: gatewayFee,
      status,
      gatewayRef:
        o.method === 'Cash on Delivery'
          ? '—'
          : faker.string.alphanumeric({ length: 12, casing: 'upper' }),
      date: o.date,
    }
  })

export const paymentMethodList = [
  {
    id: 'PM-1',
    name: 'Cash on Delivery',
    type: 'Offline',
    fee: '0%',
    mode: 'Live',
    status: 'Enabled',
  },
  {
    id: 'PM-2',
    name: 'bKash',
    type: 'Mobile wallet',
    fee: '1.85%',
    mode: 'Live',
    status: 'Enabled',
  },
  {
    id: 'PM-3',
    name: 'Nagad',
    type: 'Mobile wallet',
    fee: '1.5%',
    mode: 'Live',
    status: 'Enabled',
  },
  {
    id: 'PM-4',
    name: 'Rocket',
    type: 'Mobile wallet',
    fee: '1.8%',
    mode: 'Live',
    status: 'Enabled',
  },
  {
    id: 'PM-5',
    name: 'SSLCommerz',
    type: 'Card / Net banking',
    fee: '2.3%',
    mode: 'Live',
    status: 'Enabled',
  },
  {
    id: 'PM-6',
    name: 'Stripe',
    type: 'International card',
    fee: '2.9% + 30¢',
    mode: 'Sandbox',
    status: 'Enabled',
  },
  {
    id: 'PM-7',
    name: 'PayPal',
    type: 'International wallet',
    fee: '3.4%',
    mode: 'Sandbox',
    status: 'Disabled',
  },
]

/* ------------------------------------------------------- Returns & refunds */

export const returnReasons = [
  {
    id: 'RR-1',
    reason: 'Wrong size',
    type: 'Exchange',
    requests: 38,
    restockable: 'Yes',
    status: 'Active',
  },
  {
    id: 'RR-2',
    reason: 'Damaged / defective',
    type: 'Refund',
    requests: 22,
    restockable: 'No',
    status: 'Active',
  },
  {
    id: 'RR-3',
    reason: 'Not as described',
    type: 'Refund',
    requests: 17,
    restockable: 'After inspection',
    status: 'Active',
  },
  {
    id: 'RR-4',
    reason: 'Changed mind',
    type: 'Refund',
    requests: 14,
    restockable: 'Yes',
    status: 'Active',
  },
  {
    id: 'RR-5',
    reason: 'Wrong item delivered',
    type: 'Exchange',
    requests: 9,
    restockable: 'Yes',
    status: 'Active',
  },
  {
    id: 'RR-6',
    reason: 'Late delivery',
    type: 'Refund',
    requests: 6,
    restockable: 'Yes',
    status: 'Active',
  },
]

export const returns = Array.from({ length: 30 }, (_, i) => {
  const o = orders[(i * 3 + 5) % orders.length]
  const line = o.lines[0]
  const type = i % 3 === 0 ? 'Exchange' : 'Return'
  const status = faker.helpers.weightedArrayElement([
    { value: 'Requested', weight: 3 },
    { value: 'Approved', weight: 2 },
    { value: 'Inspecting', weight: 2 },
    { value: 'Rejected', weight: 0.8 },
    { value: 'Completed', weight: 3 },
  ])
  return {
    id: `RMA-${430 - i}`,
    order: o.id,
    customer: o.customer,
    product: line.name,
    qty: 1,
    type,
    reason: pick(returnReasons).reason,
    inspection:
      status === 'Inspecting'
        ? 'In progress'
        : ['Approved', 'Completed'].includes(status)
          ? pick(['Passed – Restock', 'Passed – Restock', 'Failed – Damaged'])
          : 'Not started',
    amount: line.price,
    status,
    date: recent(40),
  }
})

export const refunds = returns
  .filter(
    (r) => r.type === 'Return' && ['Approved', 'Completed'].includes(r.status)
  )
  .map((r, i) => ({
    id: `RF-${pad(900 - i, 3)}`,
    rma: r.id,
    order: r.order,
    customer: r.customer,
    amount: r.amount,
    method: pick(['Original method', 'bKash', 'Store credit']),
    status:
      r.status === 'Completed'
        ? 'Refunded'
        : i % 2
          ? 'Processing'
          : 'Pending Approval',
    date: r.date,
  }))

/* --------------------------------------------------------------- Promotions */

export const coupons = [
  ['WELCOME200', 'Fixed', 200, 1000, null, 1000, 1, 'All products'],
  ['NOVA10', 'Percentage', 10, 1500, 500, 5000, 3, 'All products'],
  ['EID25', 'Percentage', 25, 3000, 1500, 2000, 1, 'Fashion'],
  ['FREESHIP', 'Free shipping', 0, 2000, null, null, 5, 'All products'],
  ['TECH500', 'Fixed', 500, 8000, null, 800, 1, 'Electronics'],
  ['BOISHAKH15', 'Percentage', 15, 2500, 1000, 1500, 1, 'Fashion'],
  ['APPONLY', 'Percentage', 8, 1000, 400, null, 2, 'Mobile app orders'],
  ['FLASH1111', 'Percentage', 30, 2000, 2000, 1111, 1, 'Selected products'],
  ['VIP20', 'Percentage', 20, 5000, 3000, 300, 2, 'VIP customers'],
  ['BEAUTY10', 'Percentage', 10, 1200, 600, 900, 1, 'Beauty'],
].map(
  (
    [code, type, value, minOrder, maxDiscount, limit, perCustomer, scope],
    i
  ) => {
    const used = limit
      ? Math.min(limit as number, int(10, (limit as number) * 0.95))
      : int(80, 900)
    return {
      id: `CPN-${pad(i + 1, 3)}`,
      code: code as string,
      type: type as string,
      value: value as number,
      minOrder: minOrder as number,
      maxDiscount: maxDiscount as number | null,
      usageLimit: limit as number | null,
      used,
      perCustomer: perCustomer as number,
      scope: scope as string,
      start: faker.date.recent({ days: 40 }).toISOString(),
      end: i === 7 ? faker.date.recent({ days: 5 }).toISOString() : soon(50),
      status: i === 7 ? 'Expired' : i === 9 ? 'Scheduled' : 'Active',
    }
  }
)

export const flashSales = [
  ['11.11 Mega Sale', 30, 48, 'Ended'],
  ['Black Friday Week', 40, 62, 'Active'],
  ['Weekend Tech Deals', 15, 24, 'Scheduled'],
  ['Midnight Fashion Drop', 25, 18, 'Scheduled'],
  ['Eid Flash Hour', 35, 40, 'Ended'],
  ['Beauty Bonanza', 20, 22, 'Draft'],
].map(([name, discount, products, status], i) => ({
  id: `FS-${i + 1}`,
  name: name as string,
  discount: discount as number,
  products: products as number,
  sold: status === 'Draft' || status === 'Scheduled' ? 0 : int(240, 1800),
  revenue:
    status === 'Draft' || status === 'Scheduled' ? 0 : int(4, 38) * 100000,
  starts: status === 'Scheduled' ? soon(14) : recent(30),
  status: status as string,
}))

export const campaigns = [
  ['Winter Wardrobe Refresh', 'Seasonal', 'Website, Email, Facebook'],
  ['Black Friday 2026', 'Sale event', 'All channels'],
  ['New Customer Welcome', 'Lifecycle', 'Email, SMS'],
  ['Eid ul-Adha Collection', 'Festival', 'Website, Facebook, Instagram'],
  ['Back to Campus', 'Seasonal', 'Instagram, Google'],
  ['Loyalty Double Points', 'Loyalty', 'App, Email'],
].map(([name, type, channels], i) => ({
  id: `CMP-${pad(i + 1, 3)}`,
  name,
  type,
  channels,
  budget: int(5, 40) * 10000,
  spent: int(1, 30) * 10000,
  revenue: int(8, 90) * 100000,
  status: ['Active', 'Active', 'Active', 'Completed', 'Scheduled', 'Paused'][i],
  starts: recent(40),
  ends: soon(30),
}))

export const discountRules = [
  {
    id: 'DR-1',
    name: 'Buy 2 Get 10% off',
    condition: 'Cart qty ≥ 2',
    action: '10% off cart',
    priority: 1,
    status: 'Active',
  },
  {
    id: 'DR-2',
    name: 'Bulk order 50+ items',
    condition: 'Cart qty ≥ 50',
    action: '15% off cart',
    priority: 2,
    status: 'Active',
  },
  {
    id: 'DR-3',
    name: 'VIP group discount',
    condition: 'Customer group = VIP',
    action: '10% off',
    priority: 3,
    status: 'Active',
  },
  {
    id: 'DR-4',
    name: 'Free gift over ৳5,000',
    condition: 'Subtotal ≥ ৳5,000',
    action: 'Add free tote bag',
    priority: 4,
    status: 'Active',
  },
  {
    id: 'DR-5',
    name: 'bKash cashback',
    condition: 'Payment = bKash',
    action: '5% cashback (max ৳200)',
    priority: 5,
    status: 'Paused',
  },
]

export const banners = [
  ['Black Friday — up to 40% off', 'Homepage hero', 1],
  ['New Arrivals: Winter 26', 'Homepage hero', 2],
  ['Free shipping over ৳3,000', 'Top announcement bar', 1],
  ['Electronics week', 'Category: Electronics', 1],
  ['Download the app — 8% off', 'Homepage mid-strip', 1],
  ['Eid Collection teaser', 'Homepage hero', 3],
].map(([title, placement, position], i) => ({
  id: `BN-${i + 1}`,
  title: title as string,
  placement: placement as string,
  position: position as number,
  clicks: int(400, 9800),
  ctr: faker.number.float({ min: 0.8, max: 6.4, fractionDigits: 1 }),
  status: i === 5 ? 'Inactive' : 'Active',
  hue: (i * 61) % 360,
  ends: soon(30),
}))

export const giftCards = Array.from({ length: 18 }, (_, i) => {
  const value = pick([500, 1000, 2000, 5000, 10000])
  const balance = i % 3 === 0 ? value : i % 3 === 1 ? round(value * 0.4, 10) : 0
  return {
    id: `GC-${faker.string.alphanumeric({ length: 8, casing: 'upper' })}`,
    value,
    balance,
    purchaser: pick(customerNames),
    recipient: pick(customerNames),
    status: balance === 0 ? 'Redeemed' : i === 4 ? 'Disabled' : 'Active',
    issued: recent(120),
    expires: soon(300),
  }
})

export const loyaltyLedger = customers.slice(0, 28).map((c, i) => ({
  id: `LP-${pad(i + 1)}`,
  customer: c.name,
  tier: c.spent > 100000 ? 'Platinum' : c.spent > 40000 ? 'Gold' : 'Silver',
  earned: Math.round(c.spent / 100),
  redeemed: Math.round(
    (c.spent / 100) * faker.number.float({ min: 0.1, max: 0.7 })
  ),
  balance: 0,
  lastActivity: c.lastOrder ?? c.joined,
}))
loyaltyLedger.forEach((l) => (l.balance = l.earned - l.redeemed))

/* ---------------------------------------------------------------- Marketing */

const marketingStatus = [
  'Sent',
  'Sent',
  'Scheduled',
  'Draft',
  'Sent',
  'Sending',
] as const
export const emailCampaigns = [
  'Black Friday preview',
  'Winter lookbook',
  'Your cart misses you',
  'Members-only early access',
  'November newsletter',
  'Review your recent order',
].map((name, i) => ({
  id: `EM-${pad(i + 1, 3)}`,
  name,
  segment: pick([
    'All subscribers',
    'VIP customers',
    'Inactive 90 days',
    'Recent buyers',
  ]),
  recipients: int(1200, 24000),
  openRate: faker.number.float({ min: 18, max: 46, fractionDigits: 1 }),
  clickRate: faker.number.float({ min: 1.4, max: 8.2, fractionDigits: 1 }),
  status: marketingStatus[i],
  date: recent(30),
}))
export const smsCampaigns = [
  'Flash sale starts in 1 hour',
  'COD order confirmation',
  'Eid greetings + 10% off',
  'Delivery delay notice',
  'Win-back offer',
  'App launch promo',
].map((name, i) => ({
  id: `SMS-${pad(i + 1, 3)}`,
  name,
  segment: pick([
    'All customers',
    'Dhaka customers',
    'App users',
    'Inactive 60 days',
  ]),
  recipients: int(800, 18000),
  delivered: faker.number.float({ min: 91, max: 99, fractionDigits: 1 }),
  cost: int(4, 60) * 100,
  status: marketingStatus[i],
  date: recent(30),
}))
export const pushNotifications = [
  'Price drop on your wishlist',
  'Your order is out for delivery',
  'Weekend deals are live',
  'New arrivals just dropped',
  'Points expiring soon',
  'Back in stock: Earbuds Pro',
].map((title, i) => ({
  id: `PN-${pad(i + 1, 3)}`,
  title,
  audience: pick([
    'All app users',
    'Wishlist watchers',
    'Android users',
    'iOS users',
  ]),
  sent: int(2000, 30000),
  openRate: faker.number.float({ min: 4, max: 21, fractionDigits: 1 }),
  status: marketingStatus[i],
  date: recent(20),
}))
export const abandonedCarts = Array.from({ length: 24 }, (_, i) => {
  const c = customers[(i * 5) % customers.length]
  const items = int(1, 5)
  return {
    id: `CART-${pad(3300 - i)}`,
    customer: c.name,
    email: c.email,
    items,
    value: items * int(800, 5200),
    stage: pick(['Cart', 'Checkout – address', 'Checkout – payment']),
    reminders: int(0, 3),
    status: i % 5 === 0 ? 'Recovered' : i % 4 === 0 ? 'Reminder sent' : 'Open',
    date: recent(14),
  }
})
export const subscribers = Array.from({ length: 50 }, (_, i) => ({
  id: `SUB-${pad(i + 1)}`,
  email: faker.internet.email().toLowerCase(),
  source: pick(['Footer form', 'Checkout', 'Popup', 'Mobile app']),
  status: i % 11 === 0 ? 'Unsubscribed' : 'Subscribed',
  date: recent(200),
}))
export const segments = [
  {
    id: 'SEG-1',
    name: 'High value (spent > ৳50K)',
    customers: customers.filter((c) => c.spent > 50000).length,
    rule: 'Total spend > ৳50,000',
    updated: recent(5),
  },
  {
    id: 'SEG-2',
    name: 'At risk (no order 90d)',
    customers: 186,
    rule: 'Last order > 90 days',
    updated: recent(5),
  },
  {
    id: 'SEG-3',
    name: 'Dhaka COD buyers',
    customers: 412,
    rule: 'City = Dhaka AND method = COD',
    updated: recent(5),
  },
  {
    id: 'SEG-4',
    name: 'App-only shoppers',
    customers: 238,
    rule: 'Channel = Mobile App',
    updated: recent(5),
  },
]

/* --------------------------------------------------------------------- CMS */

export const blogPosts = [
  'How to style a Jamdani saree for winter weddings',
  'Choosing the right earbuds in 2026',
  '5 kitchen gadgets worth the counter space',
  'A beginner guide to attar and oud',
  'Our sustainability report 2026',
  'Behind the scenes: Dhaka warehouse',
  'Skincare routine for dry season',
  'Gift guide: under ৳2,000',
  'Smartwatch vs fitness band',
  'Packing list for a Sylhet weekend',
].map((title, i) => ({
  id: `BL-${pad(i + 1, 3)}`,
  title,
  author: pick(['Ayesha Rahman', 'Nusrat Jahan', 'Content Team']),
  category: pick(['Style', 'Tech', 'Home', 'Company', 'Beauty']),
  views: int(300, 14000),
  status: i === 0 ? 'Draft' : i === 1 ? 'Scheduled' : 'Published',
  date: recent(120),
}))
export const cmsPages = [
  ['Home', '/'],
  ['About Us', '/about'],
  ['Contact Us', '/contact'],
  ['Privacy Policy', '/privacy'],
  ['Terms & Conditions', '/terms'],
  ['FAQ', '/faq'],
  ['Shipping Policy', '/shipping-policy'],
  ['Return Policy', '/returns'],
].map(([title, slug], i) => ({
  id: `PG-${i + 1}`,
  title,
  slug,
  template: i === 0 ? 'Homepage builder' : 'Rich text',
  status: 'Published',
  updated: recent(90),
}))
export const faqs = [
  ['How long does delivery take?', 'Shipping'],
  ['Can I pay with bKash?', 'Payments'],
  ['What is your return policy?', 'Returns'],
  ['Do you ship outside Dhaka?', 'Shipping'],
  ['How do I track my order?', 'Orders'],
  ['Is Cash on Delivery available?', 'Payments'],
  ['How do loyalty points work?', 'Account'],
  ['Can I change my order after placing it?', 'Orders'],
].map(([question, category], i) => ({
  id: `FAQ-${i + 1}`,
  question,
  category,
  order: i + 1,
  status: i === 7 ? 'Hidden' : 'Visible',
}))
export const menus = [
  {
    id: 'MN-1',
    name: 'Main navigation',
    location: 'Header',
    items: 9,
    updated: recent(20),
  },
  {
    id: 'MN-2',
    name: 'Footer — Shop',
    location: 'Footer column 1',
    items: 6,
    updated: recent(60),
  },
  {
    id: 'MN-3',
    name: 'Footer — Help',
    location: 'Footer column 2',
    items: 5,
    updated: recent(60),
  },
  {
    id: 'MN-4',
    name: 'Mobile drawer',
    location: 'Mobile',
    items: 11,
    updated: recent(20),
  },
]

/* ------------------------------------------------------------ Staff & access */

export const roles = [
  ['Super Admin', 'Full access to every module and setting'],
  ['Admin', 'Everything except billing and role management'],
  ['Inventory Manager', 'Products, stock and warehouses'],
  ['Order Manager', 'Orders, shipping and returns'],
  ['Sales Manager', 'Promotions, marketing and sales reports'],
  ['Warehouse Manager', 'Stock movements for assigned warehouses'],
  ['Accountant', 'Payments, refunds and financial reports'],
  ['Customer Support', 'Customers, orders (view) and support'],
].map(([name, description], i) => ({
  id: `ROLE-${i + 1}`,
  name,
  description,
  users: 0,
  system: i === 0,
}))

export const staff = [
  ['Ayesha Rahman', 'Super Admin'],
  ['Rafiq Ahmed', 'Inventory Manager'],
  ['Nusrat Jahan', 'Order Manager'],
  ['Tanvir Hasan', 'Warehouse Manager'],
  ['Mitu Akter', 'Warehouse Manager'],
  ['Imran Kabir', 'Accountant'],
  ['Sadia Islam', 'Customer Support'],
  ['Farhan Chowdhury', 'Sales Manager'],
  ['Lamia Haque', 'Customer Support'],
  ['Arif Hossain', 'Admin'],
  ['Jannat Ara', 'Customer Support'],
  ['Sabbir Khan', 'Order Manager'],
].map(([name, role], i) => ({
  id: `STF-${pad(i + 1, 3)}`,
  name,
  email: `${name.split(' ')[0].toLowerCase()}@storely.io`,
  role,
  phone: `+8801${int(3, 9)}${faker.string.numeric(8)}`,
  twoFactor: i % 4 !== 3,
  status: i === 10 ? 'Suspended' : i === 11 ? 'Invited' : 'Active',
  lastLogin: i === 11 ? null : recent(7),
}))
roles.forEach((r) => (r.users = staff.filter((s) => s.role === r.name).length))

export const activityLogs = Array.from({ length: 60 }, (_, i) => {
  const s = staff[i % 10]
  const [action, module, target] = pick([
    ['Updated order status', 'Orders', `ORD-${int(1980, 2100)} → Shipped`],
    ['Created product', 'Catalog', pick(products).name],
    ['Adjusted stock', 'Inventory', `${pick(products).sku} (−2)`],
    ['Approved refund', 'Returns', `RF-${int(880, 900)}`],
    ['Changed setting', 'Settings', 'Tax rate 5% → 7.5%'],
    ['Received purchase', 'Purchase', `PO-${int(300, 340)}`],
    ['Deleted coupon', 'Promotions', 'SUMMER5'],
    ['Exported report', 'Reports', 'Sales — October'],
  ] as const)
  return {
    id: `LOG-${pad(9900 - i)}`,
    user: s.name,
    role: s.role,
    action,
    module,
    target,
    ip: faker.internet.ipv4(),
    date: faker.date.recent({ days: 10 }).toISOString(),
  }
}).sort((a, b) => (a.date < b.date ? 1 : -1))

export const loginHistory = Array.from({ length: 36 }, (_, i) => {
  const s = staff[i % staff.length]
  return {
    id: `LGN-${pad(5000 - i)}`,
    user: s.name,
    email: s.email,
    device: pick([
      'Chrome · Windows',
      'Safari · macOS',
      'Chrome · Android',
      'Safari · iOS',
      'Edge · Windows',
    ]),
    ip: faker.internet.ipv4(),
    location: pick(['Dhaka, BD', 'Chattogram, BD', 'Sylhet, BD', 'Unknown']),
    status: i % 9 === 4 ? 'Failed' : 'Success',
    date: faker.date.recent({ days: 14 }).toISOString(),
  }
}).sort((a, b) => (a.date < b.date ? 1 : -1))

export const backups = Array.from({ length: 8 }, (_, i) => ({
  id: `BK-${pad(120 - i, 3)}`,
  type: i % 4 === 0 ? 'Manual' : 'Scheduled (daily)',
  size: `${faker.number.float({ min: 210, max: 260, fractionDigits: 1 })} MB`,
  status: i === 3 ? 'Failed' : 'Completed',
  date: new Date(
    Date.parse('2026-11-23T02:00:00Z') - i * 86400000
  ).toISOString(),
}))

/* ------------------------------------------------------------ Time series */

const months = [
  'Dec',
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
]
export const monthly = months.map((month, i) => {
  const seasonal = [
    1.05, 0.9, 0.86, 1.25, 1.18, 1.0, 0.94, 0.97, 1.02, 1.08, 1.12, 1.34,
  ][i]
  const revenue = Math.round(
    1850000 *
      seasonal *
      (1 + i * 0.025) *
      faker.number.float({ min: 0.95, max: 1.05 })
  )
  const orders = Math.round(revenue / 2480)
  const cogs = Math.round(revenue * 0.58)
  const discounts = Math.round(revenue * 0.05)
  const refunds = Math.round(revenue * 0.025)
  const shippingCost = Math.round(orders * 72)
  const expenses = Math.round(revenue * 0.09)
  return {
    month,
    revenue,
    orders,
    cogs,
    discounts,
    refunds,
    shippingCost,
    expenses,
    profit: revenue - cogs - discounts - refunds - shippingCost - expenses,
    customers: Math.round(orders * 0.34),
    newCustomers: Math.round(orders * 0.21),
    purchases: Math.round(cogs * faker.number.float({ min: 0.85, max: 1.15 })),
    tax: Math.round((revenue - discounts) * 0.05),
  }
})

export const weekly = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map(
  (day, i) => ({
    day,
    thisWeek: [68, 74, 61, 66, 72, 88, 96][i] * 1000 + int(0, 4000),
    lastWeek: [62, 70, 58, 63, 66, 79, 85][i] * 1000 + int(0, 4000),
  })
)

export const daily30 = Array.from({ length: 30 }, (_, i) => {
  const d = new Date(Date.parse('2026-11-23T00:00:00Z') - (29 - i) * 86400000)
  const base = d.getUTCDay() === 5 ? 1.3 : d.getUTCDay() === 4 ? 1.15 : 1
  const orders = Math.round(
    72 * base * faker.number.float({ min: 0.85, max: 1.2 })
  )
  return {
    date: d.toISOString().slice(5, 10),
    orders,
    revenue: orders * int(2300, 2700),
  }
})

/** Count rows per value of a key — used for donut / distribution charts. */
export function countBy<T>(rows: T[], key: keyof T) {
  const map = new Map<string, number>()
  rows.forEach((r) =>
    map.set(String(r[key]), (map.get(String(r[key])) ?? 0) + 1)
  )
  return [...map.entries()].map(([name, value]) => ({ name, value }))
}

export function sumBy<T>(rows: T[], key: keyof T, valueKey: keyof T) {
  const map = new Map<string, number>()
  rows.forEach((r) =>
    map.set(
      String(r[key]),
      (map.get(String(r[key])) ?? 0) + Number(r[valueKey])
    )
  )
  return [...map.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
}
