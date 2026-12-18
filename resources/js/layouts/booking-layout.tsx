import { Link, usePage } from '@inertiajs/react';
import {
    BusFront,
    ClipboardList,
    Compass,
    LayoutDashboard,
    Search,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useCurrentUrl } from '@/hooks/use-current-url';

export default function BookingLayout({ children }: { children: ReactNode }) {
    const { auth } = usePage().props;
    const { isCurrentOrParentUrl, isCurrentUrl } = useCurrentUrl();
    const links =
        auth.user?.role === 'customer'
            ? [
                  {
                      href: '/dashboard',
                      label: 'Overview',
                      icon: LayoutDashboard,
                  },
                  {
                      href: '/my-reservations',
                      label: 'My reservations',
                      icon: ClipboardList,
                  },
                  { href: '/booking', label: 'Find a trip', icon: Search },
              ]
            : [{ href: '/booking', label: 'Find a trip', icon: Search }];

    return (
        <div className="min-h-screen bg-[#f7f9f7] lg:flex">
            <aside className="hidden w-[250px] shrink-0 flex-col bg-sidebar text-sidebar-foreground lg:flex">
                <Link href="/" className="flex items-center gap-3 px-6 py-6">
                    <span className="flex size-9 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground">
                        <BusFront className="size-5" />
                    </span>
                    <span>
                        <span className="block text-sm font-bold">LaBus</span>
                        <span className="mt-0.5 block text-[10px] tracking-[0.14em] text-sidebar-foreground/55 uppercase">
                            Bus operations
                        </span>
                    </span>
                </Link>
                <div className="px-6 pt-7 pb-3 text-[10px] font-semibold tracking-[0.16em] text-sidebar-foreground/45 uppercase">
                    Bus reservation
                </div>
                <nav className="space-y-1 px-3">
                    {links.map(({ href, label, icon: Icon }) => {
                        const isActive =
                            href === '/booking'
                                ? isCurrentOrParentUrl(href)
                                : isCurrentUrl(href);

                        return (
                            <Link
                                key={href}
                                href={href}
                                aria-current={isActive ? 'page' : undefined}
                                className={`mb-1 flex h-10 items-center gap-3 rounded-lg px-3 text-[13px] font-medium transition ${
                                    isActive
                                        ? 'bg-sidebar-primary font-semibold text-sidebar-primary-foreground'
                                        : 'text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-foreground'
                                }`}
                            >
                                <Icon className="size-4" />
                                {label}
                            </Link>
                        );
                    })}
                </nav>
            </aside>
            <div className="min-w-0 flex-1">
                <header className="flex h-[68px] items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
                    <Link
                        href="/"
                        className="flex items-center gap-2 lg:hidden"
                    >
                        <BusFront className="size-5 text-primary" />
                        <span className="text-sm font-bold">LaBus</span>
                    </Link>
                    <div className="hidden items-center gap-2 text-xs text-slate-500 lg:flex">
                        <Compass className="size-4 text-primary" />
                        Travel with confidence
                    </div>
                    <div className="ml-auto flex items-center gap-3 text-xs text-slate-500">
                        <span className="hidden sm:inline">
                            Planning a trip?
                        </span>
                        <span className="rounded-full bg-emerald-50 px-3 py-1.5 font-semibold text-emerald-700">
                            Demo booking
                        </span>
                    </div>
                </header>
                {children}
            </div>
        </div>
    );
}
