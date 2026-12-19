import { Form, Head, router, useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    BusFront,
    CalendarDays,
    Check,
    Clock3,
    Luggage,
    MapPin,
    Search,
    ShieldCheck,
    Sparkles,
    TicketCheck,
    UserCheck,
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
import { formatCurrency, formatDuration, formatDateTimePHT, getSeatPosition, dateToString } from '@/lib/utils';
import { AdminPage, AdminPanel, Breadcrumbs, Breadcrumb } from '@/components/admin-ui';

type Schedule = {
    schedule_id: number;
    bus_id: number;
    route_id: number;
    departure_date: string;
    departure_time: string;
    arrival_time?: string;
    duration?: number;
    fare?: number | string;
    available_seats: number;
    bus: {
        bus_number: number;
        seating_capacity: number;
    };
    route: {
        route_name: string;
    };
};

interface Props {
    schedules: Schedule[];
}

const inputClass = 'h-10 rounded-lg border-slate-200 bg-white text-sm shadow-none focus-visible:ring-primary/20';

const adminSteps = [
    { label: 'SCHEDULE' },
    { label: 'PASSENGER' },
    { label: 'SEAT & CONFIRM' },
] as const;

export default function NewReservation({ schedules }: Props) {
    const { auth, flash } = usePage().props;
    const [selectedScheduleId, setSelectedScheduleId] = useState<number | null>(null);
    const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
    const [seatMapLoading, setSeatMapLoading] = useState(false);
    const [occupiedSeats, setOccupiedSeats] = useState<number[]>([]);
    const [seatingCapacity, setSeatingCapacity] = useState<number>(0);
    const [scheduleError, setScheduleError] = useState<string | null>(null);

    const { data, setData, post, processing, errors, reset } = useForm({
        schedule_id: 0,
        passenger_name: '',
        contact_information: '',
        seat_number: 0,
        status: 'pending',
    });

    const selectedSchedule = schedules.find((s) => s.schedule_id === selectedScheduleId);

    useEffect(() => {
        if (selectedScheduleId) {
            setData('schedule_id', selectedScheduleId);
            setData('seat_number', 0);
            setCurrentStep(1);
            fetchSeatMapData(selectedScheduleId);
        } else {
            setOccupiedSeats([]);
            setSeatingCapacity(0);
        }
    }, [selectedScheduleId]);

    const fetchSeatMapData = async (scheduleId: number) => {
        setSeatMapLoading(true);
        try {
            const response = await fetch(`/admin/schedules/${scheduleId}/seats`, {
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

    function handleScheduleSelect(scheduleId: number) {
        setSelectedScheduleId(scheduleId);
        setScheduleError(null);
    }

    function setSelectedSeat(seat: number | null) {
        if (seat !== null) {
            setData('seat_number', seat);
            setCurrentStep(3);
        }
    }

    function submitReservation(event: React.MouseEvent<HTMLButtonElement>) {
        if (!selectedSchedule) return;
        post('/admin/manage-reservations', {
            onSuccess: () => {
                reset('passenger_name', 'contact_information', 'seat_number');
                setSelectedScheduleId(null);
                setCurrentStep(1);
            },
            preserveScroll: true,
        });
    }

    function goBack() {
        router.visit('/admin/manage-reservations');
    }

    return (
        <>
            <Head title="New Reservation" />
            <AdminPage
                title="New reservation"
                description="Record a passenger booking for an upcoming departure. Seats lock immediately upon creation."
                action={
                    <Button variant="ghost" size="sm" onClick={goBack}>
                        <ArrowLeft className="mr-2 size-4" />
                        Back to list
                    </Button>
                }
            >
                <Breadcrumbs>
                    <Breadcrumb href="/admin/manage-reservations">Reservations</Breadcrumb>
                    <Breadcrumb current>New</Breadcrumb>
                </Breadcrumbs>

                <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(340px,0.85fr)]">
                    {/* Left: Schedule Selection Cards */}
                    <section className="space-y-4">
                        <div>
                            <p className="mb-1 text-xs font-semibold tracking-[0.14em] text-primary uppercase">
                                Available departures
                            </p>
                            <h2 className="text-xl font-semibold tracking-tight text-slate-900">
                                Choose a schedule
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                {schedules.length} upcoming departures
                            </p>
                        </div>

                        {schedules.length ? (
                            schedules.map((schedule) => (
                                <article
                                    key={schedule.schedule_id}
                                    className={`rounded-2xl border bg-white p-5 shadow-[0_8px_24px_-20px_rgba(15,45,38,0.35)] transition ${
                                        selectedScheduleId === schedule.schedule_id
                                            ? 'border-primary shadow-[0_0_0_2px_rgba(22,119,91,0.2)]'
                                            : 'border-slate-200 hover:border-emerald-200'
                                    } sm:p-6`}
                                    onClick={() => handleScheduleSelect(schedule.schedule_id)}
                                >
                                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
                                        <div className="flex min-w-0 flex-1 items-center gap-4">
                                            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                                                <BusFront className="size-5" />
                                            </span>
                                            <div className="min-w-0">
                                                <h3 className="truncate text-sm font-semibold text-slate-900">
                                                    Bus {schedule.bus.bus_number} · {schedule.route.route_name}
                                                </h3>
                                                <p className="mt-1 text-xs text-slate-500">
                                                    {dateToString(new Date(`${schedule.departure_date}T00:00:00`))}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex flex-1 items-center justify-between gap-4 lg:justify-center">
                                            <div>
                                                <p className="text-xl font-semibold tracking-tight text-slate-900">
                                                    {schedule.departure_time}
                                                </p>
                                                <p className="mt-1 text-xs text-slate-500">Departure</p>
                                            </div>
                                            <div className="flex min-w-[92px] flex-col items-center text-slate-400">
                                                <span className="text-[10px]">
                                                    {formatDuration(schedule.duration ?? 0)}
                                                </span>
                                                <span className="relative mt-2 h-px w-full bg-slate-200">
                                                    <ArrowRight className="absolute -top-2 -right-0.5 size-4 bg-white text-primary" />
                                                </span>
                                            </div>
                                            <div>
                                                <p className="text-xl font-semibold tracking-tight text-slate-900">
                                                    {schedule.arrival_time ?? '—'}
                                                </p>
                                                <p className="mt-1 text-xs text-slate-500">Arrival</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4 lg:min-w-[180px] lg:flex-col lg:items-end lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
                                            <div className="lg:text-right">
                                                <p className="text-lg font-bold text-slate-900">
                                                    {formatCurrency(Number(schedule.fare ?? 0))}
                                                </p>
                                                <p className="mt-1 text-[11px] text-slate-500">
                                                    {schedule.available_seats} seats left
                                                </p>
                                            </div>
                                            <Button
                                                className={`h-10 w-full rounded-lg transition ${
                                                    selectedScheduleId === schedule.schedule_id
                                                        ? 'bg-primary text-white'
                                                        : 'bg-white text-slate-700 hover:bg-emerald-50'
                                                }`}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleScheduleSelect(schedule.schedule_id);
                                                }}
                                            >
                                                {selectedScheduleId === schedule.schedule_id ? (
                                                    <>
                                                        <Check className="mr-1.5 size-3.5" />
                                                        Selected
                                                    </>
                                                ) : (
                                                    <>
                                                        <TicketCheck className="mr-1.5 size-3.5" />
                                                        Choose
                                                    </>
                                                )}
                                            </Button>
                                        </div>
                                    </div>
                                </article>
                            ))
                        ) : (
                            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                                <BusFront className="mx-auto size-8 text-slate-300" />
                                <h3 className="mt-3 text-sm font-semibold text-slate-800">
                                    No upcoming departures
                                </h3>
                                <p className="mt-1 text-xs text-slate-500">
                                    Create a schedule before adding a reservation.
                                </p>
                            </div>
                        )}

                        {scheduleError && (
                            <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
                                {scheduleError}
                            </p>
                        )}
                    </section>

                    {/* Right: 3-Column Booking Grid */}
                    {selectedSchedule && (
                        <div className="xl:col-span-1">
                            <div className="space-y-5">
                                {/* Step Indicator */}
                                <StepIndicator
                                    currentStep={currentStep}
                                    steps={adminSteps}
                                    className="w-full"
                                />

                                {/* 3-Column Grid */}
                                <div className="grid gap-4 lg:grid-cols-3">
                                    {/* 01 / SCHEDULE */}
                                    <div className="lg:col-span-1 space-y-4">
                                        <AdminPanel
                                            title="01 / SCHEDULE"
                                            description="Confirm the departure details."
                                            className="h-full"
                                        >
                                            <dl className="grid gap-3 text-sm">
                                                <div className="flex justify-between">
                                                    <dt className="text-slate-500">Route</dt>
                                                    <dd className="font-medium text-slate-900">{selectedSchedule.route.route_name}</dd>
                                                </div>
                                                <div className="flex justify-between">
                                                    <dt className="text-slate-500">Bus</dt>
                                                    <dd className="font-medium text-slate-900">Bus {selectedSchedule.bus.bus_number}</dd>
                                                </div>
                                                <div className="flex justify-between">
                                                    <dt className="text-slate-500">Date</dt>
                                                    <dd className="font-medium text-slate-900">
                                                        {dateToString(new Date(`${selectedSchedule.departure_date}T00:00:00`))}
                                                    </dd>
                                                </div>
                                                <div className="flex justify-between">
                                                    <dt className="text-slate-500">Departure → Arrival</dt>
                                                    <dd className="font-medium text-slate-900">
                                                        {selectedSchedule.departure_time} → {selectedSchedule.arrival_time}
                                                    </dd>
                                                </div>
                                                <div className="flex justify-between">
                                                    <dt className="text-slate-500">Duration</dt>
                                                    <dd className="font-medium text-slate-900">
                                                        {formatDuration(selectedSchedule.duration ?? 0)}
                                                    </dd>
                                                </div>
                                                <div className="flex justify-between border-t border-slate-100 pt-3">
                                                    <dt className="text-slate-500">Available seats</dt>
                                                    <dd className="font-medium text-slate-900">
                                                        {selectedSchedule.available_seats} of {selectedSchedule.bus.seating_capacity}
                                                    </dd>
                                                </div>
                                            </dl>

                                            <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                                                <ShieldCheck className="size-3.5 shrink-0" />
                                                <span>Seat locks immediately upon creation. Pending reservations need approval.</span>
                                            </div>
                                        </AdminPanel>
                                    </div>

                                    {/* 02 / PASSENGER */}
                                    <div className="lg:col-span-1 space-y-4">
                                        <AdminPanel
                                            title="02 / PASSENGER"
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
                                                        name="contact_information"
                                                        value={data.contact_information}
                                                        onChange={(e) => setData('contact_information', e.target.value)}
                                                        placeholder="Email or phone number"
                                                        required
                                                    />
                                                    <InputError message={errors.contact_information} />
                                                </label>
                                                <label className="block">
                                                    <span className="mb-1.5 block text-xs font-medium text-slate-600">
                                                        Status
                                                    </span>
                                                    <Select value={data.status} onValueChange={(value) => setData('status', value)}>
                                                        <SelectTrigger className={inputClass}>
                                                            <SelectValue placeholder="Select status" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="pending">Pending (needs approval)</SelectItem>
                                                            <SelectItem value="confirmed">Confirmed</SelectItem>
                                                            <SelectItem value="cancelled">Cancelled</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                    <InputError message={errors.status} />
                                                </label>
                                            </div>
                                        </AdminPanel>
                                    </div>

                                    {/* 03 / SEAT & CONFIRM */}
                                    <div className="lg:col-span-1 space-y-4">
                                        <AdminPanel
                                            title="03 / SEAT & CONFIRM"
                                            description="Choose a seat and create the reservation."
                                            className="h-full bg-[#123a34] text-white"
                                        >
                                            <div className="space-y-4">
                                                {/* Seat Map */}
                                                <div className="space-y-3">
                                                    <div className="flex flex-wrap gap-3 text-[10px] text-white/60">
                                                        <span className="flex items-center gap-1.5">
                                                            <span className="size-3 rounded border border-white/20 bg-white/[0.07]" />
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
                                                        disabled={seatMapLoading || !selectedSchedule}
                                                        loading={seatMapLoading}
                                                    />
                                                </div>

                                                {/* Seat Summary */}
                                                <div className="rounded-xl border border-white/10 bg-white/[0.07] p-4 space-y-3">
                                                    <div className="flex justify-between text-xs">
                                                        <dt className="text-white/60">Selected seat</dt>
                                                        <dd className="font-medium text-white">
                                                            {data.seat_number ? `Seat ${data.seat_number} · ${getSeatPosition(data.seat_number)}` : '—'}
                                                        </dd>
                                                    </div>
                                                    <div className="flex justify-between text-xs border-t border-white/10 pt-3">
                                                        <dt className="text-white/60">Status</dt>
                                                        <dd>
                                                            <span className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium capitalize ring-1 ring-inset">
                                                                {data.status === 'confirmed' && (
                                                                    <>
                                                                        <UserCheck className="mr-1.5 size-3" />
                                                                        Confirmed
                                                                    </>
                                                                )}
                                                                {data.status === 'cancelled' && (
                                                                    <>
                                                                        <X className="mr-1.5 size-3" />
                                                                        Cancelled
                                                                    </>
                                                                )}
                                                                {data.status === 'pending' && (
                                                                    <>
                                                                        <span className="mr-1.5 size-3 rounded-full bg-amber-500" />
                                                                        Pending
                                                                    </>
                                                                )}
                                                            </span>
                                                        </dd>
                                                    </div>
                                                </div>

                                                {/* Fare Summary */}
                                                <div className="rounded-xl border border-white/10 bg-white/[0.07] p-4">
                                                    <div className="flex justify-between text-xs text-white/60">
                                                        <span>Seat fare</span>
                                                        <span>{formatCurrency(Number(selectedSchedule.fare))}</span>
                                                    </div>
                                                    <div className="mt-3 flex justify-between border-t border-white/10 pt-3 text-sm font-semibold text-white">
                                                        <span>Total payable</span>
                                                        <span>{formatCurrency(Number(selectedSchedule.fare))}</span>
                                                    </div>
                                                </div>

                                                {/* After-reserving count */}
                                                <div className="flex items-center justify-between text-[11px] text-white/60">
                                                    <span>
                                                        {occupiedSeats.length} occupied · {selectedSchedule.available_seats} seats available
                                                    </span>
                                                </div>

                                                {/* Submit */}
                                                <Button
                                                    type="button"
                                                    disabled={data.seat_number === 0 || processing}
                                                    onClick={submitReservation}
                                                    className="h-11 w-full rounded-lg bg-primary text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-slate-400"
                                                >
                                                    {processing ? (
                                                        <>
                                                            <svg className="mr-2 h-4 w-4 animate-spin" viewBox="0 0 24 24">
                                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                                            </svg>
                                                            Creating reservation…
                                                        </>
                                                    ) : (
                                                        `Create reservation for seat ${data.seat_number || 'XX'}`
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
            </AdminPage>
        </>
    );
}