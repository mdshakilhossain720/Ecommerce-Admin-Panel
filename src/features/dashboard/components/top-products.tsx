import { IconPackage } from '@tabler/icons-react'
import { StatusBadge } from '@/components/status-badge'
import { topProducts } from '../data/dashboard-data'
import { SectionCard } from './section-card'

const maxSold = Math.max(...topProducts.map((p) => p.sold))

export function TopProducts() {
  return (
    <SectionCard
      title='Top Selling Products'
      description='Best performers this month'
      contentClassName='pt-4 sm:pt-5'
    >
      <ul className='space-y-4'>
        {topProducts.map((p) => (
          <li key={p.id} className='flex items-center gap-3'>
            <span
              className='flex size-11 shrink-0 items-center justify-center rounded-xl'
              style={{
                background: `oklch(0.94 0.04 ${p.hue} / 0.9)`,
                color: `oklch(0.5 0.16 ${p.hue})`,
              }}
              aria-hidden
            >
              <IconPackage className='size-5' />
            </span>
            <div className='min-w-0 flex-1'>
              <div className='flex items-center justify-between gap-2'>
                <p className='truncate text-sm font-medium'>{p.name}</p>
                <p className='text-sm font-semibold tabular-nums'>${p.price}</p>
              </div>
              <div className='mt-1.5 flex items-center gap-2'>
                <div className='bg-muted h-1.5 flex-1 overflow-hidden rounded-full'>
                  <div
                    className='bg-chart-1 h-full rounded-full'
                    style={{ width: `${(p.sold / maxSold) * 100}%` }}
                  />
                </div>
                <span className='text-muted-foreground w-16 text-right text-xs tabular-nums'>
                  {p.sold} sold
                </span>
              </div>
              <div className='mt-1.5 flex items-center justify-between'>
                <span className='text-muted-foreground text-xs'>
                  {p.id} · {p.category}
                </span>
                <StatusBadge
                  status={p.status}
                  className='px-2 py-0.5 text-[11px]'
                />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </SectionCard>
  )
}
