import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Armchair,
    BusFront,
    Check,
    Clock3,
    MapPin,
    ShieldCheck,
    UserRound,
} from 'lucide-react';
import { type FormEvent } from 'react';
import InputError from '@/components/input-error';

interface Trip {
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
    seating_capacity: number;
}

interface Props {
    trip: Trip;
    occupiedSeats: number[];
}

function formatTime(value: string) {
    const [hour = '0', minute = '00'] = value.split(':');
    const date = new Date();
    date.setHours(Number(hour), Number(minute), 0, 0);
    return date.toLocaleTimeString('en', {
        hour: 'numeric',
        minute: '2-digit',
    });
}

function formatDate(value: string) {
    return new Date(`${value}T00:00:00`).toLocaleDateString('en', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

function formatCurrency(value: number | string) {
    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        maximumFractionDigits: 2,
    }).format(Number(value));
}

export default function SelectSeat({ trip, occupiedSeats }: Props) {
    const { auth } = usePage().props;
    const { data, setData, post, processing, errors } = useForm({
        schedule_id: trip.schedule_id,
        seat_number: 0,
        passenger_name: auth.user.name,
        phone: '',
    });
    const selectedSeat = data.seat_number || null;
    const seatRows: (number | null | undefined)[][] = Array.from(
        { length: Math.ceil(trip.seating_capacity / 4) },
        (_, row) =>
            [row * 4 + 1, row * 4 + 2, null, row * 4 + 3, row * 4 + 4].map(
                (seat) =>
                    seat !== null && seat > trip.seating_capacity ? null : seat,
            ),
    );

    function submitReservation(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        post('/booking', { preserveScroll: true });
    }

    return (
        <>
            <Head title="Choose your seat" />
            <main className="mx-auto max-w-[1450px] space-y-6 px-4 py-6 sm:px-7 sm:py-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <Link
                            href="/booking"
                            className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-primary"
                        >
                            <ArrowLeft className="size-3.5" />
                            Back to trips
                        </Link>
                        <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
                            Step 2 of 2
                        </p>
                        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                            Choose your seat
                        </h1>
                    </div>
                    <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                        <ShieldCheck className="size-3.5" />
                        {trip.available_seats} seats available
                    </span>
                </div>

                <section className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
                    <div className="space-y-5">
                        <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                            <div className="flex flex-wrap items-center justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    <span className="flex size-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                                        <BusFront className="size-5" />
                                    </span>
                                    <div>
                                        <p className="text-sm font-semibold text-slate-900">
                                            Bus {trip.bus_number}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            {trip.driver_name}
                                        </p>
                                    </div>
                                </div>
                                <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                                    {trip.from} to {trip.to}
                                </span>
                            </div>
                            <div className="mt-5 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
                                <div className="flex items-center gap-2.5">
                                    <Clock3 className="size-4 text-primary" />
                                    <div>
                                        <p className="text-[10px] text-slate-400">
                                            DEPARTURE
                                        </p>
                                        <p className="mt-0.5 text-xs font-semibold text-slate-800">
                                            {formatTime(trip.departure_time)} ·{' '}
                                            {formatDate(trip.departure_date)}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2.5">
                                    <MapPin className="size-4 text-primary" />
                                    <div>
                                        <p className="text-[10px] text-slate-400">
                                            ARRIVAL
                                        </p>
                                        <p className="mt-0.5 text-xs font-semibold text-slate-800">
                                            {formatTime(trip.arrival_time)} ·{' '}
                                            {trip.to}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2.5">
                                    <UserRound className="size-4 text-primary" />
                                    <div>
                                        <p className="text-[10px] text-slate-400">
                                            PASSENGERS
                                        </p>
                                        <p className="mt-0.5 text-xs font-semibold text-slate-800">
                                            1 adult
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </article>

                        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(260px,0.72fr)]">
                            <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div>
                                        <h2 className="text-sm font-semibold text-slate-900">
                                            Select a seat
                                        </h2>
                                        <p className="mt-1 text-xs text-slate-500">
                                            Tap an available seat to choose it.
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap gap-3 text-[10px] text-slate-500">
                                        <span className="flex items-center gap-1.5">
                                            <span className="size-3 rounded border border-slate-300 bg-white" />
                                            Available
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <span className="size-3 rounded bg-primary" />
                                            Selected
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <span className="size-3 rounded bg-slate-200" />
                                            Occupied
                                        </span>
                                    </div>
                                </div>

                                <div className="mx-auto mt-6 max-w-[330px] rounded-[30px] border border-slate-200 bg-slate-50 p-4 sm:p-5">
                                    <div className="mb-5 flex items-center justify-between rounded-xl bg-white px-4 py-3 text-slate-400 ring-1 ring-slate-100">
                                        <span className="text-[10px] font-semibold tracking-widest uppercase">
                                            Front of bus
                                        </span>
                                        <Armchair className="size-4" />
                                    </div>
                                    <div className="space-y-3">
                                        {seatRows.map((row, rowIndex) => (
                                            <div
                                                key={rowIndex}
                                                className="grid grid-cols-5 items-center justify-items-center gap-3"
                                            >
                                                {row.map((seat, seatIndex) =>
                                                    seat === null ? (
                                                        <span
                                                            key={`aisle-${rowIndex}-${seatIndex}`}
                                                            className="text-[9px] text-slate-300"
                                                            aria-hidden="true"
                                                        >
                                                            {rowIndex + 1}
                                                        </span>
                                                    ) : seat === undefined ? (
                                                        <span
                                                            key={`empty-${rowIndex}-${seatIndex}`}
                                                            className="h-10 w-11"
                                                            aria-hidden="true"
                                                        />
                                                    ) : (
                                                        <button
                                                            key={seat}
                                                            type="button"
                                                            disabled={occupiedSeats.includes(
                                                                seat,
                                                            )}
                                                            aria-pressed={
                                                                selectedSeat ===
                                                                seat
                                                            }
                                                            aria-label={`Seat ${seat}${occupiedSeats.includes(seat) ? ', occupied' : ''}`}
                                                            onClick={() =>
                                                                setData(
                                                                    'seat_number',
                                                                    seat,
                                                                )
                                                            }
                                                            className={`flex h-10 w-11 flex-col items-center justify-center rounded-lg border text-[10px] font-semibold transition ${
                                                                occupiedSeats.includes(
                                                                    seat,
                                                                )
                                                                    ? 'cursor-not-allowed border-slate-200 bg-slate-200 text-slate-400'
                                                                    : selectedSeat ===
                                                                        seat
                                                                      ? 'border-primary bg-primary text-white shadow-md shadow-emerald-900/20'
                                                                      : 'border-slate-300 bg-white text-slate-700 hover:border-primary hover:bg-emerald-50'
                                                            }`}
                                                        >
                                                            {selectedSeat ===
                                                            seat ? (
                                                                <Check className="size-3.5" />
                                                            ) : (
                                                                seat
                                                            )}
                                                        </button>
                                                    ),
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                    <p className="mt-5 border-t border-slate-200 pt-4 text-center text-[10px] text-slate-400">
                                        Rear of bus
                                    </p>
                                </div>
                            </section>

                            <form
                                onSubmit={submitReservation}
                                className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
                            >
                                <h2 className="text-sm font-semibold text-slate-900">
                                    Passenger details
                                </h2>
                                <p className="mt-1 text-xs text-slate-500">
                                    We will email updates to {auth.user.email}.
                                    New reservations need employee approval.
                                </p>
                                <div className="mt-5 space-y-4">
                                    <label className="block">
                                        <span className="mb-1.5 block text-xs font-medium text-slate-600">
                                            Full name
                                        </span>
                                        <input
                                            className={inputClass}
                                            type="text"
                                            name="passenger_name"
                                            value={data.passenger_name}
                                            onChange={(event) =>
                                                setData(
                                                    'passenger_name',
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="Passenger name"
                                            required
                                        />
                                        <InputError
                                            message={errors.passenger_name}
                                        />
                                    </label>
                                    <label className="block">
                                        <span className="mb-1.5 block text-xs font-medium text-slate-600">
                                            Phone number
                                        </span>
                                        <input
                                            className={inputClass}
                                            type="tel"
                                            name="phone"
                                            value={data.phone}
                                            onChange={(event) =>
                                                setData(
                                                    'phone',
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="+63 9XX XXX XXXX"
                                            required
                                        />
                                        <InputError message={errors.phone} />
                                    </label>
                                </div>
                                <InputError message={errors.seat_number} />
                                <div className="mt-5 rounded-xl bg-slate-50 p-4">
                                    <div className="flex justify-between text-xs text-slate-500">
                                        <span>Seat fare</span>
                                        <span>{formatCurrency(trip.fare)}</span>
                                    </div>
                                    <div className="mt-3 flex justify-between border-t border-slate-200 pt-3 text-sm font-semibold text-slate-900">
                                        <span>Payable to operator</span>
                                        <span>{formatCurrency(trip.fare)}</span>
                                    </div>
                                </div>
                                <button
                                    type="submit"
                                    disabled={
                                        selectedSeat === null || processing
                                    }
                                    className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#16775b] px-4 text-sm font-semibold text-white transition hover:bg-[#12664d] disabled:cursor-not-allowed disabled:bg-slate-300"
                                >
                                    {processing
                                        ? 'Reserving seat…'
                                        : 'Confirm reservation'}
                                </button>
                            </form>
                        </div>
                    </div>

                    <aside className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                        <p className="text-xs font-semibold tracking-[0.12em] text-primary uppercase">
                            Your trip
                        </p>
                        <h2 className="mt-2 text-lg font-semibold text-slate-900">
                            {trip.from}{' '}
                            <span className="text-slate-300">→</span> {trip.to}
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">
                            {formatDate(trip.departure_date)} · 1 passenger
                        </p>
                        <div className="my-5 space-y-4 border-y border-slate-100 py-5">
                            <div className="flex gap-3">
                                <span className="mt-1.5 size-2 rounded-full bg-emerald-500" />
                                <div>
                                    <p className="text-xs font-semibold text-slate-800">
                                        {formatTime(trip.departure_time)}
                                    </p>
                                    <p className="mt-0.5 text-xs text-slate-500">
                                        {trip.from}
                                    </p>
                                </div>
                            </div>
                            <div className="ml-1 h-5 border-l border-dashed border-slate-300" />
                            <div className="flex gap-3">
                                <span className="mt-1.5 size-2 rounded-full bg-[#153b34]" />
                                <div>
                                    <p className="text-xs font-semibold text-slate-800">
                                        {formatTime(trip.arrival_time)}
                                    </p>
                                    <p className="mt-0.5 text-xs text-slate-500">
                                        {trip.to}
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center justify-between text-xs text-slate-500">
                            <span>Selected seat</span>
                            <span className="font-semibold text-slate-900">
                                {selectedSeat ?? 'Choose a seat'}
                            </span>
                        </div>
                        <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-[11px] leading-5 text-emerald-800">
                            <Check className="size-4 shrink-0" />
                            Your seat selection stays visible while you review
                            the trip.
                        </div>
                        <Link
                            href="/booking"
                            className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-primary"
                        >
                            <ArrowLeft className="size-3.5" />
                            Change trip
                        </Link>
                    </aside>
                </section>
            </main>
        </>
    );
}

const inputClass =
    'h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10';
