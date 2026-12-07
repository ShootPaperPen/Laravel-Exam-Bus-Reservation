import { Link } from '@inertiajs/react';
import { ArrowUpRight, BusFront, MapPin } from 'lucide-react';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSplitLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <main className="grid min-h-screen bg-white lg:grid-cols-[minmax(0,1.05fr)_minmax(460px,0.95fr)]">
            <section className="auth-landscape relative hidden min-h-screen overflow-hidden text-white lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
                <svg
                    className="absolute inset-x-0 bottom-0 z-0 h-[68%] w-full"
                    viewBox="0 0 900 640"
                    preserveAspectRatio="xMidYMax slice"
                    aria-hidden="true"
                >
                    <path
                        d="M0 368 115 280l92 62 146-162 142 154 92-95 122 128 95-76 96 87v262H0Z"
                        fill="#315e50"
                        opacity=".65"
                    />
                    <path
                        d="m0 447 122-96 109 77 128-106 121 76 103-90 124 102 110-73 83 63v240H0Z"
                        fill="#173e37"
                    />
                    <path
                        d="m0 519 148-85 112 56 119-76 141 82 137-68 139 68 104-49v193H0Z"
                        fill="#0b2827"
                    />
                    <path
                        d="M0 565c146-24 280-13 408 18 153 38 308 24 492-11v68H0Z"
                        fill="#061c1e"
                    />
                    <path
                        d="M275 520c106-46 222-46 349 0"
                        fill="none"
                        stroke="#a9ccb2"
                        strokeDasharray="5 13"
                        strokeLinecap="round"
                        strokeWidth="3"
                        opacity=".7"
                    />
                </svg>
                <Link
                    href={home()}
                    className="relative z-10 flex w-fit items-center gap-3"
                >
                    <span className="flex size-10 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15">
                        <BusFront className="size-5" />
                    </span>
                    <span className="text-lg font-semibold tracking-tight">
                        Wayfare
                    </span>
                </Link>
                <div className="relative z-10 mb-8 max-w-xl">
                    <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs text-white/85 backdrop-blur">
                        <MapPin className="size-3.5" />
                        Your next stop starts here
                    </span>
                    <h1 className="max-w-lg text-4xl leading-[1.12] font-semibold tracking-tight xl:text-5xl">
                        A seat for your next story.
                    </h1>
                    <p className="mt-4 max-w-md text-sm leading-6 text-white/70">
                        Find your route, reserve your seat, and make the miles
                        between moments count.
                    </p>
                    <div className="mt-10 flex items-center gap-2 text-xs text-white/55">
                        <span>Travel easy</span>
                        <ArrowUpRight className="size-3.5" />
                        <span>Arrive happy</span>
                    </div>
                </div>
                <p className="relative z-10 text-xs text-white/50">
                    © {new Date().getFullYear()} Wayfare. Travel well.
                </p>
            </section>
            <section className="auth-form-panel flex min-h-screen items-center justify-center px-5 py-12 sm:px-10 lg:px-14">
                <div className="w-full max-w-[410px]">
                    <Link
                        href={home()}
                        className="mb-10 flex w-fit items-center gap-2.5 lg:hidden"
                    >
                        <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                            <BusFront className="size-5" />
                        </span>
                        <span className="font-semibold tracking-tight">
                            Wayfare
                        </span>
                    </Link>
                    <div className="mb-8">
                        <h2 className="text-3xl font-semibold tracking-tight text-slate-900">
                            {title}
                        </h2>
                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            {description}
                        </p>
                    </div>
                    {children}
                </div>
            </section>
        </main>
    );
}
