import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    BusFront,
    CalendarDays,
    Check,
    MapPin,
    ShieldCheck,
    Sparkles,
} from 'lucide-react';
import { dashboard, login, register } from '@/routes';

export default function Welcome() {
    const { auth, currentTeam } = usePage().props;
    const dashboardUrl = currentTeam ? dashboard(currentTeam.slug) : '/';

    return (
        <>
            <Head title="Travel made easy" />
            <main className="min-h-screen overflow-hidden bg-[#f7f9f7]">
                <header className="relative z-10 mx-auto flex h-[76px] max-w-[1320px] items-center justify-between px-5 sm:px-8">
                    <Link href="/" className="flex items-center gap-2.5">
                        <span className="flex size-10 items-center justify-center rounded-xl bg-[#123a34] text-emerald-100">
                            <BusFront className="size-5" />
                        </span>
                        <span className="text-base font-bold tracking-tight text-slate-900">
                            Wayfare
                        </span>
                    </Link>
                    <nav className="flex items-center gap-2 sm:gap-4">
                        <Link
                            href="/booking"
                            className="hidden px-3 py-2 text-sm font-medium text-slate-600 transition hover:text-primary sm:block"
                        >
                            Find a trip
                        </Link>
                        {auth.user ? (
                            <Link
                                href={dashboardUrl}
                                className="rounded-lg bg-[#123a34] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1b5148]"
                            >
                                Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href={login()}
                                    className="px-3 py-2 text-sm font-semibold text-slate-600 hover:text-slate-900"
                                >
                                    Log in
                                </Link>
                                <Link
                                    href={register()}
                                    className="rounded-lg bg-[#123a34] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1b5148]"
                                >
                                    Create account
                                </Link>
                            </>
                        )}
                    </nav>
                </header>

                <section className="relative mx-auto grid max-w-[1320px] items-center gap-12 px-5 pt-10 pb-20 sm:px-8 lg:min-h-[620px] lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:pt-12 lg:pb-24">
                    <div className="relative z-10">
                        <span className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 shadow-sm">
                            <Sparkles className="size-3.5" />
                            Your next adventure, made simple
                        </span>
                        <h1 className="mt-7 max-w-2xl text-5xl leading-[1.04] font-semibold tracking-[-0.045em] text-[#153b34] sm:text-6xl xl:text-7xl">
                            Go further.
                            <br />
                            <span className="text-[#4d8c70]">
                                Feel at home.
                            </span>
                        </h1>
                        <p className="mt-6 max-w-lg text-base leading-7 text-slate-600">
                            Find a seat for every journey. Browse routes, choose
                            the ride that fits, and let the road take care of
                            the rest.
                        </p>
                        <div className="mt-8 flex flex-wrap items-center gap-3">
                            <Link
                                href="/booking"
                                className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#16775b] px-5 text-sm font-semibold text-white shadow-[0_8px_24px_-12px_rgba(22,119,91,.65)] transition hover:bg-[#12664d]"
                            >
                                Find your trip
                                <ArrowRight className="size-4" />
                            </Link>
                            <span className="inline-flex items-center gap-2 px-2 text-xs text-slate-500">
                                <ShieldCheck className="size-4 text-emerald-700" />
                                Easy, comfortable journeys
                            </span>
                        </div>
                        <div className="mt-12 flex flex-wrap gap-x-8 gap-y-4 border-t border-slate-200 pt-6">
                            {[
                                'Comfortable rides',
                                'Simple seat selection',
                                'Helpful support',
                            ].map((item) => (
                                <span
                                    key={item}
                                    className="inline-flex items-center gap-2 text-xs font-medium text-slate-600"
                                >
                                    <Check className="size-4 text-emerald-700" />
                                    {item}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="relative mx-auto w-full max-w-[540px]">
                        <div className="absolute -top-8 -right-8 size-40 rounded-full bg-emerald-100/70 blur-3xl" />
                        <div className="absolute -bottom-10 -left-10 size-48 rounded-full bg-amber-100/70 blur-3xl" />
                        <div className="relative overflow-hidden rounded-[28px] bg-[#123a34] p-6 text-white shadow-[0_32px_70px_-35px_rgba(14,58,50,.7)] sm:p-8">
                            <div className="absolute top-0 right-0 h-56 w-56 rounded-full bg-emerald-300/10 blur-2xl" />
                            <div className="relative">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-xs font-medium tracking-wide text-emerald-100/65 uppercase">
                                            Travel your way
                                        </p>
                                        <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                                            Where to next?
                                        </h2>
                                    </div>
                                    <span className="flex size-11 items-center justify-center rounded-2xl bg-white/10">
                                        <BusFront className="size-5 text-emerald-200" />
                                    </span>
                                </div>
                                <div className="mt-7 space-y-3">
                                    <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4">
                                        <div className="flex items-center gap-3">
                                            <span className="flex size-9 items-center justify-center rounded-xl bg-white/10 text-emerald-200">
                                                <MapPin className="size-4" />
                                            </span>
                                            <div>
                                                <p className="text-[10px] tracking-wide text-white/50 uppercase">
                                                    From
                                                </p>
                                                <p className="mt-1 text-sm font-medium">
                                                    Choose a departure city
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4">
                                        <div className="flex items-center gap-3">
                                            <span className="flex size-9 items-center justify-center rounded-xl bg-white/10 text-emerald-200">
                                                <MapPin className="size-4" />
                                            </span>
                                            <div>
                                                <p className="text-[10px] tracking-wide text-white/50 uppercase">
                                                    To
                                                </p>
                                                <p className="mt-1 text-sm font-medium">
                                                    Find your destination
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4">
                                        <div className="flex items-center gap-3">
                                            <span className="flex size-9 items-center justify-center rounded-xl bg-white/10 text-emerald-200">
                                                <CalendarDays className="size-4" />
                                            </span>
                                            <div>
                                                <p className="text-[10px] tracking-wide text-white/50 uppercase">
                                                    Departure
                                                </p>
                                                <p className="mt-1 text-sm font-medium">
                                                    Pick a date that works for
                                                    you
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <Link
                                    href="/booking"
                                    className="mt-5 flex h-12 items-center justify-center gap-2 rounded-xl bg-[#b8e4c4] text-sm font-semibold text-[#103a32] transition hover:bg-[#c9efd3]"
                                >
                                    Search journeys
                                    <ArrowRight className="size-4" />
                                </Link>
                                <p className="mt-4 text-center text-[11px] text-white/45">
                                    Choose your route and seat in just a few
                                    steps
                                </p>
                            </div>
                        </div>
                        <div className="absolute -bottom-6 -left-4 hidden items-center gap-3 rounded-2xl border border-slate-100 bg-white px-4 py-3 shadow-xl sm:flex">
                            <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                                <CalendarDays className="size-4" />
                            </span>
                            <span>
                                <span className="block text-xs font-semibold text-slate-800">
                                    Your next trip
                                </span>
                                <span className="mt-0.5 block text-[10px] text-slate-500">
                                    A few clicks away
                                </span>
                            </span>
                        </div>
                    </div>
                </section>

                <section className="border-t border-slate-200 bg-white">
                    <div className="mx-auto flex max-w-[1320px] flex-col gap-4 px-5 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8">
                        <p>Thoughtful travel, from departure to arrival.</p>
                        <Link
                            href="/booking"
                            className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
                        >
                            Explore available journeys
                            <ArrowRight className="size-3.5" />
                        </Link>
                    </div>
                </section>
            </main>
        </>
    );
}
