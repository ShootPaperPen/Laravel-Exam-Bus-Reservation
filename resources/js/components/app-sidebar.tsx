import { Link, usePage } from '@inertiajs/react';
import {
    BusFront,
    CalendarDays,
    ClipboardList,
    LayoutDashboard,
    Route,
    ScrollText,
    Search,
    Users,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import type { NavItem } from '@/types';

export function AppSidebar() {
    const page = usePage();
    const { auth } = page.props;
    const dashboardUrl = '/dashboard';

    const operationsItems: NavItem[] = [
        {
            title: 'Overview',
            href: dashboardUrl,
            icon: LayoutDashboard,
        },
        {
            title: 'Buses',
            href: '/admin/manage-buses',
            icon: BusFront,
        },
        {
            title: 'Routes',
            href: '/admin/manage-routes',
            icon: Route,
        },
        {
            title: 'Schedules',
            href: '/admin/manage-schedules',
            icon: CalendarDays,
        },
        {
            title: 'Reservations',
            href: '/admin/manage-reservations',
            icon: ClipboardList,
        },
    ];
    const mainNavItems: NavItem[] =
        auth.user.role === 'customer'
            ? [
                  {
                      title: 'Overview',
                      href: dashboardUrl,
                      icon: LayoutDashboard,
                  },
                  {
                      title: 'My reservations',
                      href: '/my-reservations',
                      icon: ClipboardList,
                  },
                  { title: 'Find a trip', href: '/booking', icon: Search },
              ]
            : [
                  ...operationsItems,
                  ...(auth.user.role === 'admin'
                      ? [
                            {
                                title: 'Users',
                                href: '/admin/users',
                                icon: Users,
                            },
                            {
                                title: 'Logs',
                                href: '/admin/logs',
                                icon: ScrollText,
                            },
                        ]
                      : []),
              ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader className="px-4 pt-4 pb-5 group-data-[collapsible=icon]:px-2">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            asChild
                            className="h-auto hover:bg-transparent"
                        >
                            <Link href={dashboardUrl} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
                <p className="mt-4 px-2 text-[10px] font-semibold tracking-[0.16em] text-sidebar-foreground/45 uppercase group-data-[collapsible=icon]:hidden">
                    Bus reservation
                </p>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
