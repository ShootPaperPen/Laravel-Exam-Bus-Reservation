import { Head, Link } from '@inertiajs/react';
import { ArrowRight, BusFront, TicketCheck } from 'lucide-react';
import {
    AdminPage,
    AdminPanel,
    StatusPill,
    TableCell,
    TableHead,
    TableShell,
} from '@/components/admin-ui';
import { Button } from '@/components/ui/button';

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

export default function CustomerDashboard({
    reservations,
}: {
    reservations: CustomerReservation[];
}) {
    return (
        <>
            <Head title="My trips" />
            <AdminPage
                title="Your trips"
                description="Book a journey and keep track of its approval status."
                action={
                    <Button asChild>
                        <Link href="/booking">
                            <BusFront className="size-4" />
                            Find a trip
                        </Link>
                    </Button>
                }
            >
                <AdminPanel
                    title="Recent reservations"
                    description="Pending reservations are held while an employee reviews them."
                    action={
                        <Link
                            href="/my-reservations"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                        >
                            View all <ArrowRight className="size-3.5" />
                        </Link>
                    }
                    bodyClassName="px-0 pb-0"
                >
                    <TableShell>
                        <TableHead>
                            <th className="px-5 py-3.5 sm:px-6">Trip</th>
                            <th className="px-5 py-3.5 sm:px-6">Departure</th>
                            <th className="px-5 py-3.5 sm:px-6">Seat</th>
                            <th className="px-5 py-3.5 sm:px-6">Status</th>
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
                                            <span className="mt-0.5 block text-xs text-slate-400">
                                                Bus{' '}
                                                {
                                                    reservation.schedule.bus
                                                        .bus_number
                                                }
                                            </span>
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
                                            {reservation.seat_number}
                                        </TableCell>
                                        <TableCell>
                                            <StatusPill
                                                status={reservation.status}
                                            />
                                        </TableCell>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td
                                        colSpan={4}
                                        className="px-6 py-12 text-center text-sm text-slate-500"
                                    >
                                        <TicketCheck className="mx-auto mb-2 size-5" />
                                        No reservations yet. Find a trip to get
                                        started.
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
