import { Link } from '@inertiajs/react';
import {
    BusFront,
    CircleHelp,
    ClipboardList,
    Compass,
    Search,
} from 'lucide-react';
import type { ReactNode } from 'react';

const links = [
    { href: '/booking', label: 'Find a trip', icon: Search },
    { href: '/booking/seats', label: 'Seat selection', icon: ClipboardList },
];

export default function BookingLayout({ children }: { children: ReactNode }) {
    return (
        <div className="min-h-screen bg-[#f7f9f7] lg:flex">
            <aside className="hidden w-[250px] shrink-0 flex-col bg-[#10342f] text-white lg:flex">
                <Link href="/" className="flex items-center gap-3 px-6 py-6">
                    <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-300 text-emerald-950">
                        <BusFront className="size-5" />
                    </span>
                    <span>
                        <span className="block text-sm font-bold">Wayfare</span>
                        <span className="mt-0.5 block text-[10px] tracking-[0.14em] text-white/55 uppercase">
                            Travel portal
                        </span>
                    </span>
                </Link>
                <div className="px-6 pt-7 pb-3 text-[10px] font-semibold tracking-[0.16em] text-white/40 uppercase">
                    Your journey
                </div>
                <nav className="space-y-1 px-3">
                    {links.map(({ href, label, icon: Icon }) => (
                        <Link
                            key={href}
                            href={href}
                            className="flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-medium text-white/70 transition hover:bg-white/10 hover:text-white"
                        >
                            <Icon className="size-4" />
                            {label}
                        </Link>
                    ))}
                </nav>
                <div className="mt-auto p-4">
                    <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
                        <div className="flex size-8 items-center justify-center rounded-lg bg-white/10">
                            <CircleHelp className="size-4 text-emerald-200" />
                        </div>
                        <p className="mt-3 text-xs font-semibold">
                            Need a hand?
                        </p>
                        <p className="mt-1 text-[11px] leading-5 text-white/55">
                            Our travel team is here to help you plan your next
                            trip.
                        </p>
                    </div>
                </div>
            </aside>
            <div className="min-w-0 flex-1">
                <header className="flex h-[68px] items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
                    <Link
                        href="/"
                        className="flex items-center gap-2 lg:hidden"
                    >
                        <BusFront className="size-5 text-primary" />
                        <span className="text-sm font-bold">Wayfare</span>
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
