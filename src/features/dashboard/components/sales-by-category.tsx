import { SectionCard } from './section-card'

const categories = [
  { name: 'Electronics', sales: 32840, orders: 1240 },
  { name: 'Wearables', sales: 18420, orders: 802 },
  { name: 'Home & Kitchen', sales: 14260, orders: 688 },
  { name: 'Accessories', sales: 10980, orders: 914 },
  { name: 'Fashion', sales: 7754, orders: 421 },
]

const max = Math.max(...categories.map((c) => c.sales))
const total = categories.reduce((s, c) => s + c.sales, 0)

/** Single-series ranked bars — one hue, labels in text ink, value at bar end. */
export function SalesByCategory() {
  return (
    <SectionCard
      title='Sales by Category'
      description={`$${total.toLocaleString()} across ${categories.length} categories this month`}
      className='lg:col-span-2'
    >
      <ul className='space-y-4'>
        {categories.map((c) => {
          const share = Math.round((c.sales / total) * 100)
          return (
            <li
              key={c.name}
              className='group grid grid-cols-[minmax(92px,140px)_1fr_auto] items-center gap-3'
              title={`${c.name}: $${c.sales.toLocaleString()} · ${c.orders} orders`}
            >
              <span className='truncate text-sm'>{c.name}</span>
              <div className='bg-muted h-7 overflow-hidden rounded-md'>
                <div
                  className='bg-chart-1 group-hover:bg-primary h-full rounded-r-[4px] transition-all duration-500'
                  style={{ width: `${(c.sales / max) * 100}%` }}
                />
              </div>
              <span className='w-24 text-right text-sm tabular-nums'>
                <span className='font-medium'>
                  ${(c.sales / 1000).toFixed(1)}k
                </span>
                <span className='text-muted-foreground ml-1.5 text-xs'>
                  {share}%
                </span>
              </span>
            </li>
          )
        })}
      </ul>
    </SectionCard>
  )
}
