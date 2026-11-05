import { Link } from '@tanstack/react-router'
import { IconLayoutDashboard, IconSparkles } from '@tabler/icons-react'
import { Button } from '@/components/ui/button'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import { PageHeading } from '@/components/page-heading'

interface PlaceholderPageProps {
  title: string
  description: string
}

/** Shell for sections that are designed next — keeps nav working end to end. */
export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <>
      <AppHeader />
      <Main className='space-y-6'>
        <PageHeading title={title} description={description} />
        <div className='bg-card flex min-h-[420px] flex-col items-center justify-center gap-4 rounded-2xl border border-dashed p-8 text-center'>
          <span className='bg-accent text-accent-foreground flex size-14 items-center justify-center rounded-2xl'>
            <IconSparkles className='size-7' />
          </span>
          <div className='space-y-1'>
            <h2 className='text-lg font-semibold'>{title} is on the way</h2>
            <p className='text-muted-foreground max-w-sm text-sm'>
              This screen is next in the design queue. The layout, navigation
              and theme are already wired up.
            </p>
          </div>
          <Button asChild variant='outline' className='rounded-xl'>
            <Link to='/'>
              <IconLayoutDashboard /> Back to dashboard
            </Link>
          </Button>
        </div>
      </Main>
    </>
  )
}
