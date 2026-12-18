import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { AdminPage, AdminPanel, StatusPill } from '@/components/admin-ui';
import { Button } from '@/components/ui/button';

interface CustomerReservation {
    reservation_id: number;
    passenger_name: string;
    seat_number: number;
    reservation_date: string;
    status: string;
    schedule: {
        departure_date: string;
        departure_time: string;
        fare: string | number;
        bus: { bus_number: number };
        route: { departure_location: string; destination: string };
    };
}

export default function CustomerReservationPage({
    reservation,
}: {
    reservation: CustomerReservation;
}) {
    return (
        <>
            <Head title={`Reservation #${reservation.reservation_id}`} />
            <AdminPage
                title={`Reservation #${reservation.reservation_id}`}
                description="Trip details and current approval status."
                action={
                    <Button asChild variant="outline">
                        <Link href="/my-reservations">
                            <ArrowLeft className="size-4" />
                            Back to reservations
                        </Link>
                    </Button>
                }
            >
                <AdminPanel title="Reservation details">
                    <dl className="grid gap-4 text-sm sm:grid-cols-2">
                        <div>
                            <dt className="text-muted-foreground">Passenger</dt>
                            <dd className="font-medium">
                                {reservation.passenger_name}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">Status</dt>
                            <dd>
                                <StatusPill status={reservation.status} />
                            </dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">Route</dt>
                            <dd className="font-medium">
                                {reservation.schedule.route.departure_location}
                                {' → '}
                                {reservation.schedule.route.destination}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">
                                Bus / seat
                            </dt>
                            <dd className="font-medium">
                                {reservation.schedule.bus.bus_number}
                                {' / '}
                                {reservation.seat_number}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">Departure</dt>
                            <dd className="font-medium">
                                {reservation.schedule.departure_date}
                                {' at '}
                                {reservation.schedule.departure_time.slice(
                                    0,
                                    5,
                                )}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">Fare</dt>
                            <dd className="font-medium">
                                ₱{Number(reservation.schedule.fare).toFixed(2)}
                            </dd>
                        </div>
                    </dl>
                </AdminPanel>
            </AdminPage>
        </>
    );
}
