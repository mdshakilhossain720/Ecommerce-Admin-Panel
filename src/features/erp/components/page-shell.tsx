import { Link } from '@tanstack/react-router'
import { IconChevronRight } from '@tabler/icons-react'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import { PageHeading } from '@/components/page-heading'

export interface Crumb {
  label: string
  href?: string
}

interface PageShellProps {
  title: string
  description?: string
  crumbs?: Crumb[]
  actions?: React.ReactNode
  children: React.ReactNode
}

/** Header + breadcrumb + title row shared by every admin module page. */
export function PageShell({
  title,
  description,
  crumbs = [],
  actions,
  children,
}: PageShellProps) {
  return (
    <>
      <AppHeader />
      <Main className='space-y-5 pt-2 lg:space-y-6'>
        <div className='space-y-2'>
          <nav aria-label='Breadcrumb'>
            <ol className='text-muted-foreground flex flex-wrap items-center gap-1 text-xs'>
              <li>
                <Link to='/' className='hover:text-foreground'>
                  Home
                </Link>
              </li>
              {crumbs.map((c, i) => (
                <li key={c.label} className='flex items-center gap-1'>
                  <IconChevronRight className='size-3' aria-hidden />
                  {c.href && i < crumbs.length - 1 ? (
                    <Link to={c.href as '/'} className='hover:text-foreground'>
                      {c.label}
                    </Link>
                  ) : (
                    <span
                      className={
                        i === crumbs.length - 1 ? 'text-foreground' : undefined
                      }
                      aria-current={
                        i === crumbs.length - 1 ? 'page' : undefined
                      }
                    >
                      {c.label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <PageHeading
            title={title}
            description={description}
            actions={actions}
          />
        </div>
        {children}
      </Main>
    </>
  )
}
