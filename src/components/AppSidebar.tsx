import { Building2, LayoutDashboard, BedDouble, CalendarDays, Users, BarChart3, Sparkles, Moon, FileText, Hotel, Settings, UtensilsCrossed } from 'lucide-react';
import { NavLink } from '@/components/NavLink';
import { useAuth } from '@/contexts/AuthContext';
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, useSidebar,
} from '@/components/ui/sidebar';

const navItems = [
  { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard, roles: ['superadmin', 'admin', 'frontdesk'] },
  { title: 'Rooms', url: '/dashboard/rooms', icon: BedDouble, roles: ['admin', 'frontdesk'] },
  { title: 'Reservations', url: '/dashboard/reservations', icon: CalendarDays, roles: ['admin', 'frontdesk'] },
  { title: 'Calendar', url: '/dashboard/calendar', icon: CalendarDays, roles: ['admin', 'frontdesk'] },
  { title: 'Guests', url: '/dashboard/guests', icon: Users, roles: ['admin', 'frontdesk'] },
  { title: 'Invoice Builder', url: '/dashboard/invoice', icon: FileText, roles: ['admin', 'frontdesk'] },
  { title: 'Meal Plans', url: '/dashboard/meal-plans', icon: UtensilsCrossed, roles: ['admin'] },
  { title: 'Housekeeping', url: '/dashboard/housekeeping', icon: Sparkles, roles: ['admin', 'frontdesk'] },
  { title: 'Night Audit', url: '/dashboard/night-audit', icon: Moon, roles: ['admin'] },
  { title: 'Analytics', url: '/dashboard/analytics', icon: BarChart3, roles: ['admin'] },
  { title: 'Hotel Accounts', url: '/dashboard/admin/hotels', icon: Hotel, roles: ['superadmin'] },
  { title: 'Settings', url: '/dashboard/settings', icon: Settings, roles: ['admin', 'frontdesk'] },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const { user } = useAuth();

  const filteredItems = navItems.filter(item => user && item.roles.includes(user.role));

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary overflow-hidden">
            {user?.logoUrl ? (
              <img src={user.logoUrl + '?v=1'} alt="Hotel logo" className="h-full w-full object-contain" />
            ) : (
              <Building2 className="h-4 w-4 text-sidebar-primary-foreground" />
            )}
          </div>
          {!collapsed && (
            <span className="font-bold text-sidebar-accent-foreground truncate">
              {user?.role === 'superadmin' ? 'HotelOS' : (user?.hotelName ?? 'HotelOS')}
            </span>
          )}
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {filteredItems.map(item => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end={item.url === '/dashboard'}
                      className="hover:bg-sidebar-accent/50"
                      activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                    >
                      <item.icon className="mr-2 h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
