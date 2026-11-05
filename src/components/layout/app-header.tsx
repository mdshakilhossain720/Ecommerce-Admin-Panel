import { Header } from '@/components/layout/header'
import { NotificationsMenu } from '@/components/notifications-menu'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeToggle } from '@/components/theme-toggle'

/** Shared top navbar used by every admin page. */
export function AppHeader() {
  return (
    <Header className='bg-background/80 sticky top-0 z-40 h-16 backdrop-blur-md md:h-[72px]'>
      <Search
        placeholder='Search anything'
        className='h-10 rounded-xl md:w-64 lg:w-80'
      />
      <div className='ml-auto flex items-center gap-2 sm:gap-4'>
        <div className='hidden sm:block'>
          <ThemeToggle />
        </div>
        <span className='bg-border hidden h-6 w-px sm:block' />
        <NotificationsMenu />
        <span className='bg-border hidden h-6 w-px sm:block' />
        <ProfileDropdown />
      </div>
    </Header>
  )
}
