import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUpDown,
    BusFront,
    Clock3,
    Luggage,
    MapPin,
    Search,
    ShieldCheck,
    Sparkles,
} from 'lucide-react';
import { type FormEvent, useState } from 'react';

type Trip = {
    schedule_id: number;
    bus_number: number;
    driver_name: string;
    from: string;
    to: string;
    departure_date: string;
    departure_time: string;
    arrival_time: string;
    duration: number;
    fare: number | string;
    available_seats: number;
};

interface Props {
    trips: Trip[];
    departures: string[];
    destinations: string[];
    filters: {
        from: string;
        to: string;
        date: string;
    };
}

function formatCurrency(value: number) {
    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        maximumFractionDigits: 0,
    }).format(value);
}

export default function SearchTrips({
    trips,
    departures,
    destinations,
    filters,
}: Props) {
    const [origin, setOrigin] = useState(filters.from);
    const [destination, setDestination] = useState(filters.to);
    const [departDate, setDepartDate] = useState(filters.date);
    const matchingTrips = trips;

    function swapCities() {
        setOrigin(destination);
        setDestination(origin);
    }

    function searchTrips(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        router.get(
            '/booking',
            {
                from: origin || undefined,
                to: destination || undefined,
                date: departDate || undefined,
            },
            { preserveScroll: true },
        );
    }

    return (
        <>
            <Head title="Find a trip" />
            <main className="mx-auto max-w-[1500px] space-y-6 px-4 py-6 sm:px-7 sm:py-8">
                <section className="relative overflow-hidden rounded-3xl bg-[#123a34] px-5 py-7 text-white sm:px-8 sm:py-9">
                    <div className="absolute -top-24 -right-10 size-72 rounded-full bg-emerald-300/10 blur-3xl" />
                    <div className="relative">
                        <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.15em] text-emerald-200 uppercase">
                            <Sparkles className="size-3.5" />
                            The journey starts here
                        </span>
                        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                            Where are you heading?
                        </h1>
                        <p className="mt-2 text-sm text-white/65">
                            Compare departures and find a seat that feels right.
                        </p>

                        <form
                            className="mt-7 grid gap-3 rounded-2xl bg-white p-3 shadow-xl lg:grid-cols-[1fr_auto_1fr_1fr_auto]"
                            onSubmit={searchTrips}
                        >
                            <label className="block px-2 py-1">
                                <span className="mb-1.5 block text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
                                    From
                                </span>
                                <span className="flex items-center gap-2">
                                    <MapPin className="size-4 shrink-0 text-primary" />
                                    <select
                                        className="w-full bg-transparent text-sm font-semibold text-slate-800 outline-none"
                                        value={origin}
                                        onChange={(event) =>
                                            setOrigin(event.target.value)
                                        }
                                    >
                                        <option value="">All locations</option>
                                        {departures.map((departure) => (
                                            <option key={departure}>
                                                {departure}
                                            </option>
                                        ))}
                                    </select>
                                </span>
                            </label>
                            <button
                                type="button"
                                onClick={swapCities}
                                aria-label="Swap departure and destination"
                                className="mx-auto flex size-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-primary lg:mt-3"
                            >
                                <ArrowUpDown className="size-4" />
                            </button>
                            <label className="block px-2 py-1">
                                <span className="mb-1.5 block text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
                                    To
                                </span>
                                <span className="flex items-center gap-2">
                                    <MapPin className="size-4 shrink-0 text-emerald-600" />
                                    <select
                                        className="w-full bg-transparent text-sm font-semibold text-slate-800 outline-none"
                                        value={destination}
                                        onChange={(event) =>
                                            setDestination(event.target.value)
                                        }
                                    >
                                        <option value="">
                                            All destinations
                                        </option>
                                        {destinations.map((destination) => (
                                            <option key={destination}>
                                                {destination}
                                            </option>
                                        ))}
                                    </select>
                                </span>
                            </label>
                            <label className="block border-t border-slate-100 px-2 py-1 lg:border-t-0 lg:border-l">
                                <span className="mb-1.5 block text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
                                    Departure
                                </span>
                                <input
                                    type="date"
                                    value={departDate}
                                    onChange={(event) =>
                                        setDepartDate(event.target.value)
                                    }
                                    className="w-full bg-transparent text-sm font-semibold text-slate-800 outline-none"
                                />
                            </label>
                            <button
                                type="submit"
                                className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#16775b] px-5 text-sm font-semibold text-white transition hover:bg-[#12664d]"
                            >
                                <Search className="size-4" />
                                Search
                            </button>
                        </form>
                    </div>
                </section>

                <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(270px,0.65fr)]">
                    <section className="space-y-4">
                        <div className="flex flex-wrap items-end justify-between gap-3">
                            <div>
                                <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
                                    Available journeys
                                </p>
                                <h2 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">
                                    {origin}{' '}
                                    <span className="text-slate-300">to</span>{' '}
                                    {destination}
                                </h2>
                                <p className="mt-1 text-xs text-slate-500">
                                    {matchingTrips.length}{' '}
                                    {matchingTrips.length === 1
                                        ? 'departure'
                                        : 'departures'}{' '}
                                    found
                                </p>
                            </div>
                            {departDate && (
                                <span className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-slate-600 ring-1 ring-slate-200">
                                    {new Date(
                                        `${departDate}T00:00:00`,
                                    ).toLocaleDateString('en', {
                                        month: 'short',
                                        day: 'numeric',
                                        year: 'numeric',
                                    })}
                                </span>
                            )}
                        </div>

                        {matchingTrips.length ? (
                            matchingTrips.map((trip) => (
                                <article
                                    key={trip.schedule_id}
                                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_24px_-20px_rgba(15,45,38,0.35)] transition hover:border-emerald-200 sm:p-6"
                                >
                                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
                                        <div className="flex min-w-0 flex-1 items-center gap-4">
                                            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                                                <BusFront className="size-5" />
                                            </span>
                                            <div className="min-w-0">
                                                <h3 className="truncate text-sm font-semibold text-slate-900">
                                                    Bus {trip.bus_number}
                                                </h3>
                                                <p className="mt-1 text-xs text-slate-500">
                                                    {trip.driver_name}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-[minmax(88px,1fr)_120px_minmax(88px,1fr)] items-center gap-4">
                                            <div className="text-right">
                                                <p className="text-xl font-semibold tracking-tight text-slate-900 tabular-nums">
                                                    {trip.departure_time}
                                                </p>
                                                <p className="mt-1 text-xs text-slate-500">
                                                    {trip.from}
                                                </p>
                                            </div>
                                            <div className="flex flex-col items-center justify-center text-center text-slate-400">
                                                <span className="text-[10px]">
                                                    {trip.duration}h
                                                </span>
                                                <span className="relative mt-2 h-px w-full bg-slate-200">
                                                    <ArrowRight className="absolute -top-2 -right-0.5 size-4 bg-white text-primary" />
                                                </span>
                                            </div>
                                            <div>
                                                <p className="text-xl font-semibold tracking-tight text-slate-900 tabular-nums">
                                                    {trip.arrival_time}
                                                </p>
                                                <p className="mt-1 text-xs text-slate-500">
                                                    {trip.to}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4 lg:min-w-[155px] lg:flex-col lg:items-end lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
                                            <div className="lg:text-right">
                                                <p className="text-lg font-bold text-slate-900">
                                                    {formatCurrency(
                                                        Number(trip.fare),
                                                    )}
                                                </p>
                                                <p className="mt-1 text-[11px] text-slate-500">
                                                    {trip.available_seats} seats
                                                    left
                                                </p>
                                            </div>
                                            <Link
                                                href={`/booking/seats?trip=${trip.schedule_id}`}
                                                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#16775b] px-4 text-xs font-semibold text-white transition hover:bg-[#12664d]"
                                            >
                                                Choose seat
                                                <ArrowRight className="size-3.5" />
                                            </Link>
                                        </div>
                                    </div>
                                </article>
                            ))
                        ) : (
                            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                                <BusFront className="mx-auto size-8 text-slate-300" />
                                <h3 className="mt-3 text-sm font-semibold text-slate-800">
                                    No trips on this route yet
                                </h3>
                                <p className="mt-1 text-xs text-slate-500">
                                    Try another departure and destination.
                                </p>
                            </div>
                        )}
                    </section>

                    <aside className="space-y-4">
                        <div className="rounded-2xl border border-slate-200 bg-white p-5">
                            <div className="flex size-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                                <ShieldCheck className="size-4" />
                            </div>
                            <h3 className="mt-3 text-sm font-semibold text-slate-900">
                                Travel with peace of mind
                            </h3>
                            <p className="mt-1.5 text-xs leading-5 text-slate-500">
                                Clear trip details and seat selection help make
                                planning feel easy.
                            </p>
                            <div className="mt-4 space-y-3 border-t border-slate-100 pt-4 text-xs text-slate-600">
                                <p className="flex items-center gap-2">
                                    <Clock3 className="size-3.5 text-primary" />
                                    See departure and arrival times
                                </p>
                                <p className="flex items-center gap-2">
                                    <Luggage className="size-3.5 text-primary" />
                                    Compare coach options
                                </p>
                            </div>
                        </div>
                        <div className="rounded-2xl border border-amber-200/80 bg-amber-50/70 p-4 text-xs leading-5 text-amber-900">
                            Reservations are confirmed immediately. Online
                            payment is not collected.
                        </div>
                    </aside>
                </div>
            </main>
        </>
    );
}
