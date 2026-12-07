import { Link, usePage } from '@inertiajs/react';
import {
    BookOpen,
    BusFront,
    CalendarDays,
    ClipboardList,
    LayoutDashboard,
    Route,
    Search,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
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
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';

export function AppSidebar() {
    const page = usePage();
    const dashboardUrl = page.props.currentTeam
        ? dashboard(page.props.currentTeam.slug)
        : '/';

    const mainNavItems: NavItem[] = [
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
        {
            title: 'Book a trip',
            href: '/booking',
            icon: Search,
        },
    ];

    const footerNavItems: NavItem[] = [
        {
            title: 'Documentation',
            href: 'https://laravel.com/docs/starter-kits#react',
            icon: BookOpen,
        },
    ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader className="px-4 pt-4 pb-5">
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
                <p className="mt-4 px-2 text-[10px] font-semibold tracking-[0.16em] text-sidebar-foreground/45 uppercase">
                    Workspace
                </p>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <div className="mx-2 mb-3 rounded-xl border border-sidebar-border bg-sidebar-accent/70 p-3">
                    <p className="text-xs font-semibold text-sidebar-foreground">
                        Fleet status
                    </p>
                    <p className="mt-1 flex items-center gap-2 text-[11px] text-sidebar-foreground/65">
                        <span className="size-1.5 rounded-full bg-emerald-400" />
                        All systems operational
                    </p>
                </div>
                <NavFooter items={footerNavItems} />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
