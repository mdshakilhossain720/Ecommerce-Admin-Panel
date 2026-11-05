import { Link } from '@tanstack/react-router'
import { IconDownload, IconPlus } from '@tabler/icons-react'
import { Button } from '@/components/ui/button'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import { PageHeading } from '@/components/page-heading'
import { CustomerOverview } from './components/customer-overview'
import { EarningsReport } from './components/earnings-report'
import { RecentOrders } from './components/recent-orders'
import { RevenueChart } from './components/revenue-chart'
import { SalesByCategory } from './components/sales-by-category'
import { StatCard } from './components/stat-card'
import { TopProducts } from './components/top-products'
import { stats } from './data/dashboard-data'

export default function Dashboard() {
  return (
    <>
      <AppHeader />

      <Main className='space-y-5 pt-2 lg:space-y-6'>
        <PageHeading
          title='Dashboard'
          description="Welcome back, Ayesha — here's what's happening with your store today."
          actions={
            <>
              <Button variant='outline' className='rounded-xl'>
                <IconDownload /> Export
              </Button>
              <Button asChild className='rounded-xl'>
                <Link to='/products'>
                  <IconPlus /> Add Product
                </Link>
              </Button>
            </>
          }
        />

        {/* KPI row */}
        <div className='grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4'>
          {stats.map((s) => (
            <StatCard key={s.title} {...s} />
          ))}
        </div>

        {/* Charts */}
        <div className='grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-5'>
          <RevenueChart />
          <CustomerOverview />
        </div>

        {/* Orders + products */}
        <div className='grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-5'>
          <RecentOrders />
          <TopProducts />
        </div>

        {/* Category performance + earnings */}
        <div className='grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-5'>
          <SalesByCategory />
          <EarningsReport />
        </div>
      </Main>
    </>
  )
}
