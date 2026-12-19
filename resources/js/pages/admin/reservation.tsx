import { Form, Head, Link } from '@inertiajs/react';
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

const inputClass = 'h-10 rounded-lg border-slate-200 bg-white text-sm shadow-none focus-visible:ring-primary/20';

interface ReservationObject {
    reservation_id: number;
    schedule_id: number;
    passenger_name: string;
    contact_information: string;
    seat_number: number;
    reservation_date: string;
    status: string;
}

interface Props {
    reservations: ReservationObject[];
}

export default function Reservation({ reservations }: Props) {
    return (
        <>
            <Head title="Reservations" />
            <AdminPage
                title="Reservations"
                description="Review passenger bookings and manage seats for every scheduled trip."
                action={
                    <Link href="/admin/manage-reservations/create">
                        <Button>
                            <Plus className="mr-2 size-4" />
                            New reservation
                        </Button>
                    </Link>
                }
            >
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
            </AdminPage>
        </>
    );
}
