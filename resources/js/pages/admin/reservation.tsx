import { Form, Head } from '@inertiajs/react';
import { Plus, TicketCheck } from 'lucide-react';
import InputError from '@/components/input-error';
import {
    AdminPage,
    AdminPanel,
    StatusPill,
    TableCell,
    TableHead,
    TableShell,
} from '@/components/admin-ui';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { dateToString } from '@/lib/utils';
import { store } from '@/routes/admin/manage-reservations';

interface ReservationObject {
    reservation_id: number;
    schedule_id: number;
    passenger_name: string;
    contact_information: string;
    seat_number: number;
    reservation_date: string;
    status: string;
}

interface ScheduleOption {
    schedule_id: number;
    departure_date: string;
    departure_time: string;
}

interface Props {
    reservations: ReservationObject[];
    schedules: ScheduleOption[];
}

const inputClass =
    'h-10 rounded-lg border-slate-200 bg-white text-sm shadow-none focus-visible:ring-primary/20';

function formatSchedule(schedule: ScheduleOption) {
    return `#${schedule.schedule_id} · ${dateToString(new Date(`${schedule.departure_date}T00:00:00`))} · ${schedule.departure_time.slice(0, 5)}`;
}

export default function Reservation({ reservations, schedules }: Props) {
    return (
        <>
            <Head title="Reservations" />
            <AdminPage
                title="Reservations"
                description="Review passenger bookings and manage seats for every scheduled trip."
                action={
                    <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
                        <TicketCheck className="size-3.5" />
                        {reservations.length} bookings
                    </span>
                }
            >
                <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(310px,0.8fr)]">
                    <AdminPanel
                        title="All reservations"
                        description="Passenger details, schedule, and booking status."
                        bodyClassName="px-0 pb-0"
                    >
                        <TableShell>
                            <TableHead>
                                <th className="px-5 py-3.5 sm:px-6">
                                    Passenger
                                </th>
                                <th className="px-5 py-3.5 sm:px-6">
                                    Schedule
                                </th>
                                <th className="px-5 py-3.5 sm:px-6">Seat</th>
                                <th className="px-5 py-3.5 sm:px-6">Date</th>
                                <th className="px-5 py-3.5 sm:px-6">Status</th>
                                <th className="px-5 py-3.5 sm:px-6">Actions</th>
                            </TableHead>
                            <tbody className="divide-y divide-slate-100">
                                {reservations.length ? (
                                    reservations.map((reservation) => (
                                        <tr
                                            key={reservation.reservation_id}
                                            className="text-slate-600"
                                        >
                                            <TableCell>
                                                <span className="font-semibold text-slate-900">
                                                    {reservation.passenger_name}
                                                </span>
                                                <span className="mt-0.5 block text-xs text-slate-400">
                                                    {
                                                        reservation.contact_information
                                                    }
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                #{reservation.schedule_id}
                                            </TableCell>
                                            <TableCell>
                                                Seat {reservation.seat_number}
                                            </TableCell>
                                            <TableCell>
                                                {dateToString(
                                                    new Date(
                                                        `${reservation.reservation_date}T00:00:00`,
                                                    ),
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <StatusPill
                                                    status={reservation.status}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-col items-start gap-2">
                                                    {reservation.status ===
                                                        'pending' && (
                                                        <Form
                                                            action={`/admin/manage-reservations/${reservation.reservation_id}/approve`}
                                                            method="patch"
                                                        >
                                                            <Button
                                                                type="submit"
                                                                size="sm"
                                                            >
                                                                Approve
                                                            </Button>
                                                        </Form>
                                                    )}
                                                    <details>
                                                        <summary className="cursor-pointer text-xs font-medium text-primary">
                                                            Edit
                                                        </summary>
                                                        <Form
                                                            action={`/admin/manage-reservations/${reservation.reservation_id}`}
                                                            method="patch"
                                                            className="mt-3 min-w-56 space-y-3"
                                                        >
                                                            <Input
                                                                className={
                                                                    inputClass
                                                                }
                                                                name="passenger_name"
                                                                defaultValue={
                                                                    reservation.passenger_name
                                                                }
                                                                required
                                                            />
                                                            <Input
                                                                className={
                                                                    inputClass
                                                                }
                                                                name="contact_information"
                                                                defaultValue={
                                                                    reservation.contact_information
                                                                }
                                                                required
                                                            />
                                                            <Input
                                                                className={
                                                                    inputClass
                                                                }
                                                                name="seat_number"
                                                                type="number"
                                                                min="1"
                                                                defaultValue={
                                                                    reservation.seat_number
                                                                }
                                                                required
                                                            />
                                                            <Button
                                                                type="submit"
                                                                size="sm"
                                                            >
                                                                Save changes
                                                            </Button>
                                                        </Form>
                                                    </details>
                                                </div>
                                            </TableCell>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-6 py-12 text-center text-sm text-slate-500"
                                        >
                                            No reservations yet. New bookings
                                            will appear here.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </TableShell>
                    </AdminPanel>

                    <AdminPanel
                        title="Record a reservation"
                        description="Manually entered reservations begin pending and need approval."
                    >
                        <Form
                            {...store.form()}
                            resetOnSuccess
                            className="space-y-4"
                        >
                            {({ processing, errors }) => (
                                <>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="schedule_id">
                                            Schedule
                                        </Label>
                                        <select
                                            id="schedule_id"
                                            name="schedule_id"
                                            required
                                            defaultValue=""
                                            className={inputClass}
                                        >
                                            <option value="" disabled>
                                                Select a departure
                                            </option>
                                            {schedules.map((schedule) => (
                                                <option
                                                    key={schedule.schedule_id}
                                                    value={schedule.schedule_id}
                                                >
                                                    {formatSchedule(schedule)}
                                                </option>
                                            ))}
                                        </select>
                                        <InputError
                                            message={errors.schedule_id}
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="passenger_name">
                                            Passenger name
                                        </Label>
                                        <Input
                                            id="passenger_name"
                                            className={inputClass}
                                            name="passenger_name"
                                            placeholder="Full name"
                                            required
                                        />
                                        <InputError
                                            message={errors.passenger_name}
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="contact_information">
                                            Contact information
                                        </Label>
                                        <Input
                                            id="contact_information"
                                            className={inputClass}
                                            name="contact_information"
                                            placeholder="Email or phone number"
                                            required
                                        />
                                        <InputError
                                            message={errors.contact_information}
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="seat_number">
                                            Seat number
                                        </Label>
                                        <Input
                                            id="seat_number"
                                            className={inputClass}
                                            name="seat_number"
                                            type="number"
                                            min="1"
                                            required
                                        />
                                        <InputError
                                            message={errors.seat_number}
                                        />
                                    </div>
                                    {!schedules.length && (
                                        <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
                                            Create a schedule before adding a
                                            reservation.
                                        </p>
                                    )}
                                    <Button
                                        type="submit"
                                        disabled={
                                            processing || !schedules.length
                                        }
                                        className="mt-2 h-10 w-full rounded-lg"
                                    >
                                        <Plus className="size-4" />
                                        {processing
                                            ? 'Saving reservation…'
                                            : 'Add reservation'}
                                    </Button>
                                </>
                            )}
                        </Form>
                    </AdminPanel>
                </div>
            </AdminPage>
        </>
    );
}
