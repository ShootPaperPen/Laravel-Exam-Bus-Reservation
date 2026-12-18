import { Head, Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import {
    AdminPage,
    AdminPanel,
    StatusPill,
    TableCell,
    TableHead,
    TableShell,
} from '@/components/admin-ui';

interface CustomerReservation {
    reservation_id: number;
    seat_number: number;
    status: string;
    schedule: {
        departure_date: string;
        departure_time: string;
        bus: { bus_number: number };
        route: { departure_location: string; destination: string };
    };
}

export default function CustomerReservations({
    reservations,
}: {
    reservations: CustomerReservation[];
}) {
    return (
        <>
            <Head title="My reservations" />
            <AdminPage
                title="My reservations"
                description="Review the status and details of your trips."
            >
                <AdminPanel
                    title="Reservation history"
                    description="Select a booking to view its details."
                    bodyClassName="px-0 pb-0"
                >
                    <TableShell>
                        <TableHead>
                            <th className="px-5 py-3.5 sm:px-6">Route</th>
                            <th className="px-5 py-3.5 sm:px-6">Departure</th>
                            <th className="px-5 py-3.5 sm:px-6">Bus / Seat</th>
                            <th className="px-5 py-3.5 sm:px-6">Status</th>
                            <th className="px-5 py-3.5 sm:px-6" />
                        </TableHead>
                        <tbody className="divide-y divide-slate-100">
                            {reservations.length ? (
                                reservations.map((reservation) => (
                                    <tr
                                        key={reservation.reservation_id}
                                        className="text-slate-600"
                                    >
                                        <TableCell>
                                            {
                                                reservation.schedule.route
                                                    .departure_location
                                            }
                                            {' → '}
                                            {
                                                reservation.schedule.route
                                                    .destination
                                            }
                                        </TableCell>
                                        <TableCell>
                                            {
                                                reservation.schedule
                                                    .departure_date
                                            }{' '}
                                            {reservation.schedule.departure_time.slice(
                                                0,
                                                5,
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            {
                                                reservation.schedule.bus
                                                    .bus_number
                                            }
                                            {' / '}
                                            {reservation.seat_number}
                                        </TableCell>
                                        <TableCell>
                                            <StatusPill
                                                status={reservation.status}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Link
                                                href={`/my-reservations/${reservation.reservation_id}`}
                                                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                                            >
                                                Details{' '}
                                                <ArrowRight className="size-3.5" />
                                            </Link>
                                        </TableCell>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-6 py-12 text-center text-sm text-slate-500"
                                    >
                                        You have no reservations yet.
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
