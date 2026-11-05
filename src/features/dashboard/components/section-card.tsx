import { cn } from '@/lib/utils'

interface SectionCardProps {
  title: string
  description?: string
  action?: React.ReactNode
  className?: string
  contentClassName?: string
  children: React.ReactNode
}

/** Card with the glowing-dot title used across the dashboard. */
export function SectionCard({
  title,
  description,
  action,
  className,
  contentClassName,
  children,
}: SectionCardProps) {
  return (
    <section
      className={cn(
        'bg-card text-card-foreground flex min-w-0 flex-col rounded-2xl border shadow-[0_1px_2px_0_rgb(0_0_0/0.03)]',
        className
      )}
    >
      <header className='flex items-start justify-between gap-3 p-5 pb-0 sm:p-6 sm:pb-0'>
        <div className='min-w-0 space-y-1'>
          <h2 className='flex items-center gap-2.5 text-base font-semibold tracking-tight sm:text-lg'>
            <span className='bg-primary shadow-primary/60 size-2.5 shrink-0 rounded-full shadow-[0_2px_8px_1px]' />
            {title}
          </h2>
          {description && (
            <p className='text-muted-foreground pl-5 text-xs sm:text-sm'>
              {description}
            </p>
          )}
        </div>
        {action}
      </header>
      <div className={cn('flex-1 p-5 sm:p-6', contentClassName)}>
        {children}
      </div>
    </section>
  )
}
