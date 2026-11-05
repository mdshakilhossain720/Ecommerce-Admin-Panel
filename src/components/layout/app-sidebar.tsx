import { Link } from '@tanstack/react-router'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from '@/components/ui/sidebar'
import { NavGroup } from '@/components/layout/nav-group'
import { NavUser } from '@/components/layout/nav-user'
import { sidebarData } from './data/sidebar-data'

function BrandMark() {
  return (
    <div className='bg-primary text-primary-foreground shadow-primary/40 flex aspect-square size-8 shrink-0 items-center justify-center rounded-[10px] shadow-[0_4px_12px_-2px]'>
      <span className='border-primary-foreground size-4 rounded-full border-[3px]' />
    </div>
  )
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible='icon' variant='floating' {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size='lg'
              asChild
              className='hover:bg-transparent active:bg-transparent'
            >
              <Link to='/'>
                <BrandMark />
                <div className='grid flex-1 text-left leading-tight'>
                  <span className='text-foreground truncate text-lg font-semibold tracking-tight'>
                    Storely
                  </span>
                  <span className='text-muted-foreground truncate text-[11px]'>
                    Commerce Admin
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent className='no-scrollbar'>
        {sidebarData.navGroups.map((props) => (
          <NavGroup key={props.title} {...props} />
        ))}
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={sidebarData.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
