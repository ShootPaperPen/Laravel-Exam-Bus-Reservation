import { Form, Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUpDown,
    BusFront,
    CalendarDays,
    Check,
    Clock3,
    Luggage,
    MapPin,
    Search,
    ShieldCheck,
    Sparkles,
    X,
} from 'lucide-react';
import { type FormEvent, useState, useEffect } from 'react';
import { SeatMap } from '@/components/seat-map';
import { StepIndicator } from '@/components/step-indicator';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatCurrency, formatDuration, formatDateTimePHT, getSeatPosition, customIds } from '@/lib/utils';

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
    seating_capacity?: number;
    occupied_seats?: number[];
};

interface SelectedTrip extends Trip {
    seating_capacity: number;
    occupied_seats: number[];
}

interface Props {
    trips: Trip[];
    departures: string[];
    destinations: string[];
    filters: {
        from: string;
        to: string;
        date: string;
        trip: number | null;
    };
    selectedTrip: SelectedTrip | null;
}

const inputClass = 'h-10 rounded-lg border-slate-200 bg-white text-sm shadow-none focus-visible:ring-primary/20';

const bookingSteps = [
    { label: 'PASSENGER' },
    { label: 'CHOOSE YOUR SEAT' },
    { label: 'REVIEW & RESERVE' },
] as const;

export default function SearchTrips({
    trips,
    departures,
    destinations,
    filters,
    selectedTrip,
}: Props) {
    const { auth } = usePage().props;
    const [origin, setOrigin] = useState(filters.from);
    const [destination, setDestination] = useState(filters.to);
    const [departDate, setDepartDate] = useState(filters.date);
    const [selectedTripId, setSelectedTripId] = useState<number | null>(filters.trip);
    const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);

    const { data, setData, post, processing, errors, reset } = useForm({
        schedule_id: selectedTrip?.schedule_id ?? 0,
        seat_number: 0,
        passenger_name: auth.user?.name ?? '',
        phone: '',
        terms_accepted: false,
    });

    // Load seat map data when trip selection changes
    const [seatMapLoading, setSeatMapLoading] = useState(false);
    const [occupiedSeats, setOccupiedSeats] = useState<number[]>(selectedTrip?.occupied_seats ?? []);
    const [seatingCapacity, setSeatingCapacity] = useState<number>(selectedTrip?.seating_capacity ?? 0);

    useEffect(() => {
        if (selectedTripId) {
            const trip = trips.find((t) => t.schedule_id === selectedTripId);
            if (trip) {
                setData('schedule_id', trip.schedule_id);
                setSelectedSeat(null);
                setCurrentStep(1);
                // Fetch seat map data
                fetchSeatMapData(trip.schedule_id);
            }
        } else {
            setOccupiedSeats([]);
            setSeatingCapacity(0);
        }
    }, [selectedTripId]);

    const fetchSeatMapData = async (scheduleId: number) => {
        setSeatMapLoading(true);
        try {
            const response = await fetch(`/booking/schedules/${scheduleId}/seats`, {
                headers: { Accept: 'application/json' },
            });
            if (response.ok) {
                const data = await response.json();
                setOccupiedSeats(data.occupied_seats ?? []);
                setSeatingCapacity(data.seating_capacity ?? 0);
            }
        } catch {
            // Error handled by UI
        } finally {
            setSeatMapLoading(false);
        }
    };

    function swapCities() {
        const newOrigin = destination;
        const newDestination = origin;
        setOrigin(newOrigin);
        setDestination(newDestination);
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

    function handleTripSelect(trip: Trip) {
        if (trip.available_seats > 0) {
            setSelectedTripId(trip.schedule_id);
            router.get('/booking', { trip: trip.schedule_id }, { preserveScroll: true });
        }
    }

    function setSelectedSeat(seat: number | null) {
        if (seat !== null) {
            setData('seat_number', seat);
            setCurrentStep(2);
        }
    }

    function submitReservation(event: React.FormEvent<HTMLFormElement> | React.MouseEvent<HTMLButtonElement>) {
        event.preventDefault();
        if (!data.terms_accepted) return;
        post('/booking', {
            onSuccess: () => {
                reset('seat_number', 'terms_accepted');
                setSelectedTripId(null);
                setCurrentStep(1);
            },
            preserveScroll: true,
        });
    }

    const trip = trips.find((t) => t.schedule_id === selectedTripId);

    return (
        <>
            <Head title="Find a trip" />
            <main className="mx-auto max-w-[1500px] space-y-6 px-4 py-6 sm:px-7 sm:py-8">
                {/* Top Search Bar */}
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
                                    <Select value={origin} onValueChange={setOrigin}>
                                        <SelectTrigger className="w-full bg-transparent">
                                            <SelectValue placeholder="All locations" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="">All locations</SelectItem>
                                            {departures.map((departure) => (
                                                <SelectItem key={departure} value={departure}>
                                                    {departure}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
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
                                    <Select value={destination} onValueChange={setDestination}>
                                        <SelectTrigger className="w-full bg-transparent">
                                            <SelectValue placeholder="All destinations" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="">All destinations</SelectItem>
                                            {destinations.map((destination) => (
                                                <SelectItem key={destination} value={destination}>
                                                    {destination}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </span>
                            </label>
                            <label className="block border-t border-slate-100 px-2 py-1 lg:border-t-0 lg:border-l">
                                <span className="mb-1.5 block text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
                                    Departure
                                </span>
                                <Input
                                    type="date"
                                    value={departDate}
                                    onChange={(event) => setDepartDate(event.target.value)}
                                    className="w-full bg-transparent text-sm font-semibold text-slate-800 outline-none"
                                />
                            </label>
                            <Button type="submit" className="h-11">
                                <Search className="size-4" />
                                Search
                            </Button>
                        </form>
                    </div>
                </section>

                {/* Main Content: Departure Cards + 3-Column Booking Grid */}
                <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(270px,0.65fr)]">
                    {/* Departure Cards */}
                    <section className="space-y-4">
                        <div className="flex flex-wrap items-end justify-between gap-3">
                            <div>
                                <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
                                    Available journeys
                                </p>
                                <h2 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">
                                    {origin || 'All'}{' '}
                                    <span className="text-slate-300">to</span>{' '}
                                    {destination || 'All'}
                                </h2>
                                <p className="mt-1 text-xs text-slate-500">
                                    {trips.length} {trips.length === 1 ? 'departure' : 'departures'} found
                                </p>
                            </div>
                            {departDate && (
                                <span className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-slate-600 ring-1 ring-slate-200">
                                    {new Date(`${departDate}T00:00:00`).toLocaleDateString('en', {
                                        month: 'short',
                                        day: 'numeric',
                                        year: 'numeric',
                                    })}
                                </span>
                            )}
                        </div>

                        {trips.length ? (
                            trips.map((trip) => (
                                <article
                                    key={trip.schedule_id}
                                    className={`rounded-2xl border bg-white p-5 shadow-[0_8px_24px_-20px_rgba(15,45,38,0.35)] transition ${
                                        selectedTripId === trip.schedule_id
                                            ? 'border-primary shadow-[0_0_0_2px_rgba(22,119,91,0.2)]'
                                            : 'border-slate-200 hover:border-emerald-200'
                                    } sm:p-6`}
                                    onClick={() => handleTripSelect(trip)}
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
                                        <div className="flex flex-1 items-center justify-between gap-4 lg:justify-center">
                                            <div>
                                                <p className="text-xl font-semibold tracking-tight text-slate-900">
                                                    {trip.departure_time}
                                                </p>
                                                <p className="mt-1 text-xs text-slate-500">
                                                    {trip.from}
                                                </p>
                                            </div>
                                            <div className="flex min-w-[92px] flex-col items-center text-slate-400">
                                                <span className="text-[10px]">
                                                    {formatDuration(trip.duration)}
                                                </span>
                                                <span className="relative mt-2 h-px w-full bg-slate-200">
                                                    <ArrowRight className="absolute -top-2 -right-0.5 size-4 bg-white text-primary" />
                                                </span>
                                            </div>
                                            <div>
                                                <p className="text-xl font-semibold tracking-tight text-slate-900">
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
                                                    {formatCurrency(Number(trip.fare))}
                                                </p>
                                                <p className="mt-1 text-[11px] text-slate-500">
                                                    {trip.available_seats} seats left
                                                </p>
                                            </div>
                                            <Button
                                                className="h-10 w-full rounded-lg bg-primary text-white transition hover:bg-primary/90"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleTripSelect(trip);
                                                }}
                                            >
                                                <ArrowRight className="size-3.5" />
                                                Choose seat
                                            </Button>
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

                    {/* Sidebar / 3-Column Booking Grid when trip selected */}
                    {trip && (
                        <div className="xl:col-span-1">
                            <div className="space-y-5">
                                {/* Step Indicator */}
                                <StepIndicator
                                    currentStep={currentStep}
                                    steps={bookingSteps}
                                    className="w-full"
                                />

                                {/* 3-Column Grid */}
                                <div className="grid gap-4 lg:grid-cols-3">
                                    {/* 01 / PASSENGER */}
                                    <div className="lg:col-span-1 space-y-4">
                                        <AdminPanel
                                            title="01 / PASSENGER"
                                            description="Enter passenger details for the reservation."
                                            className="h-full"
                                        >
                                            <div className="space-y-4">
                                                <label className="block">
                                                    <span className="mb-1.5 block text-xs font-medium text-slate-600">
                                                        Passenger name
                                                    </span>
                                                    <Input
                                                        className={inputClass}
                                                        name="passenger_name"
                                                        value={data.passenger_name}
                                                        onChange={(e) => setData('passenger_name', e.target.value)}
                                                        placeholder="Full name"
                                                        required
                                                    />
                                                    <InputError message={errors.passenger_name} />
                                                </label>
                                                <label className="block">
                                                    <span className="mb-1.5 block text-xs font-medium text-slate-600">
                                                        Contact information
                                                    </span>
                                                    <Input
                                                        className={inputClass}
                                                        type="tel"
                                                        name="phone"
                                                        value={data.phone}
                                                        onChange={(e) => setData('phone', e.target.value)}
                                                        placeholder="+63 9XX XXX XXXX"
                                                        required
                                                    />
                                                    <InputError message={errors.phone} />
                                                </label>
                                                <label className="block">
                                                    <span className="mb-1.5 block text-xs font-medium text-slate-600">
                                                        Reservation date
                                                    </span>
                                                    <Input
                                                        className={inputClass}
                                                        type="date"
                                                        value={new Date().toISOString().split('T')[0]}
                                                        readOnly
                                                    />
                                                </label>
                                                <InputError message={errors.seat_number} />
                                            </div>
                                        </AdminPanel>

                                        {/* Reminder card */}
                                        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs leading-5 text-emerald-800">
                                            <p className="flex items-center gap-2">
                                                <ShieldCheck className="size-3.5 shrink-0" />
                                                New reservations need employee approval. You will receive an email once confirmed.
                                            </p>
                                        </div>
                                    </div>

                                    {/* 02 / CHOOSE YOUR SEAT */}
                                    <div className="lg:col-span-1 space-y-4">
                                        <AdminPanel
                                            title="02 / CHOOSE YOUR SEAT"
                                            description="Tap an available seat to choose it."
                                            className="h-full"
                                        >
                                            <div className="flex flex-wrap gap-3 text-[10px] text-slate-500 mb-4">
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
                                            <SeatMap
                                                seatingCapacity={seatingCapacity}
                                                occupiedSeats={occupiedSeats}
                                                selectedSeat={data.seat_number || null}
                                                onSelect={setSelectedSeat}
                                                disabled={seatMapLoading || !trip}
                                                loading={seatMapLoading}
                                            />
                                        </AdminPanel>
                                    </div>

                                    {/* 03 / REVIEW & RESERVE */}
                                    <div className="lg:col-span-1 space-y-4">
                                        <AdminPanel
                                            title="03 / REVIEW & RESERVE"
                                            description="Confirm your reservation details."
                                            className="h-full bg-[#123a34] text-white"
                                        >
                                            <div className="space-y-4">
                                                {/* Trip Summary */}
                                                <dl className="grid gap-3 text-sm">
                                                    <div className="flex justify-between">
                                                        <dt className="text-white/60">Route</dt>
                                                        <dd className="font-medium text-white">{trip.from} → {trip.to}</dd>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <dt className="text-white/60">Date</dt>
                                                        <dd className="font-medium text-white">
                                                            {formatDateTimePHT(trip.departure_date, trip.departure_time)}
                                                        </dd>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <dt className="text-white/60">Departure → Arrival</dt>
                                                        <dd className="font-medium text-white">
                                                            {trip.departure_time} → {trip.arrival_time}
                                                        </dd>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <dt className="text-white/60">Duration</dt>
                                                        <dd className="font-medium text-white">
                                                            {formatDuration(trip.duration)}
                                                        </dd>
                                                    </div>
                                                </dl>

                                                {/* Passenger & Seat Details */}
                                                <div className="rounded-xl border border-white/10 bg-white/[0.07] p-4 space-y-3">
                                                    <div className="flex justify-between text-xs">
                                                        <dt className="text-white/60">Passenger</dt>
                                                        <dd className="font-medium text-white">{data.passenger_name || '—'}</dd>
                                                    </div>
                                                    <div className="flex justify-between text-xs border-t border-white/10 pt-3">
                                                        <dt className="text-white/60">Selected seat</dt>
                                                        <dd className="font-medium text-white">
                                                            {data.seat_number ? `Seat ${data.seat_number} · ${getSeatPosition(data.seat_number)}` : '—'}
                                                        </dd>
                                                    </div>
                                                    <div className="flex justify-between text-xs border-t border-white/10 pt-3">
                                                        <dt className="text-white/60">Status</dt>
                                                        <dd>
                                                            <span className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium capitalize ring-1 ring-inset bg-amber-50 text-amber-700 ring-amber-600/15">
                                                                Pending
                                                            </span>
                                                        </dd>
                                                    </div>
                                                </div>

                                                {/* Fare Summary */}
                                                <div className="rounded-xl border border-white/10 bg-white/[0.07] p-4">
                                                    <div className="flex justify-between text-xs text-white/60">
                                                        <span>Seat fare</span>
                                                        <span>{formatCurrency(Number(trip.fare))}</span>
                                                    </div>
                                                    <div className="mt-3 flex justify-between border-t border-white/10 pt-3 text-sm font-semibold text-white">
                                                        <span>Total payable</span>
                                                        <span>{formatCurrency(Number(trip.fare))}</span>
                                                    </div>
                                                </div>

                                                {/* After-reserving count */}
                                                <div className="flex items-center justify-between text-[11px] text-white/60">
                                                    <span>
                                                        {occupiedSeats.length} occupied · {trip.available_seats} seats available
                                                    </span>
                                                </div>

                                                {/* Booking Terms & Submit */}
                                                <label className="flex items-start gap-2 rounded-lg border border-white/10 bg-white/[0.05] p-3">
                                                    <Checkbox
                                                        checked={data.terms_accepted}
                                                        onCheckedChange={(checked) => setData('terms_accepted', checked as boolean)}
                                                        className="mt-0.5 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                                                    />
                                                    <span className="text-xs leading-5 text-white/80">
                                                        I agree to the <u className="underline">booking terms & conditions</u>
                                                    </span>
                                                </label>

                                                <Button
                                                    type="button"
                                                    disabled={!data.terms_accepted || processing || data.seat_number === 0}
                                                    onClick={submitReservation}
                                                    className="h-11 w-full rounded-lg bg-primary text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-slate-400"
                                                >
                                                    {processing ? (
                                                        <>
                                                            <svg className="mr-2 h-4 w-4 animate-spin" viewBox="0 0 24 24">
                                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                                            </svg>
                                                            Reserving seat…
                                                        </>
                                                    ) : (
                                                        `Reserve seat ${data.seat_number || 'XX'}`
                                                    )}
                                                </Button>
                                            </div>
                                        </AdminPanel>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Help sidebar when no trip selected */}
                {!trip && (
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
                )}
            </main>
        </>
    );
}

// Reuse AdminPanel component inline to avoid import issues
function AdminPanel({
    title,
    description,
    children,
    className,
}: {
    title: string;
    description?: string;
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <section className={`overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_8px_24px_-20px_rgba(15,45,38,0.35)] ${className || ''}`}>
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
                <div>
                    <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
                    {description && (
                        <p className="mt-1 text-xs text-slate-500">{description}</p>
                    )}
                </div>
            </div>
            <div className="p-5 sm:p-6">{children}</div>
        </section>
    );
}