import { Form, Head, Link, router, usePage } from '@inertiajs/react';
import { Plus, Trash2, RotateCcw, Ban } from 'lucide-react';
import InputError from '@/components/input-error';
import {
    AdminPage,
    AdminPanel,
    StatusPill,
    TableCell,
    TableControls,
    TableHead,
    TableShell,
    Pagination,
} from '@/components/admin-ui';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { dateToString } from '@/lib/utils';
import { ConfirmActionDialog } from '@/components/confirm-action-dialog';
import { useState, useEffect, useRef } from 'react';

interface ReservationObject {
    reservation_id: number;
    schedule_id: number;
    passenger_name: string;
    contact_information: string;
    seat_number: number;
    reservation_date: string;
    status: string;
    schedule?: {
        bus?: { bus_number: number };
        route?: { route_name: string; departure_location: string; destination: string };
        departure_date: string;
        departure_time: string;
    };
    user?: { name: string; email: string };
}

interface TrashedReservationObject {
    reservation_id: number;
    schedule_id: number;
    passenger_name: string;
    seat_number: number;
    reservation_date: string;
    status: string;
    deleted_at: string;
}

interface PaginatedResult<Reservation> {
    data: Reservation[];
    current_page: number;
    last_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: { url: string | null; label: string; active: boolean }[];
}

interface Props {
    reservations?: PaginatedResult<ReservationObject>;
    trashedReservations?: TrashedReservationObject[];
    filters?: { search: string; sort: string; direction: 'asc' | 'desc' };
}

const emptyPaginated: PaginatedResult<ReservationObject> = {
    data: [], total: 0, current_page: 1, last_page: 1, from: null, to: null, links: [],
};

const inputClass = 'h-10 rounded-lg border-slate-200 bg-white text-sm shadow-none focus-visible:ring-primary/20';

const SORT_OPTIONS = [
    { value: 'created_at', label: 'Created' },
    { value: 'passenger_name', label: 'Passenger' },
    { value: 'reservation_date', label: 'Date' },
    { value: 'status', label: 'Status' },
];

function formatDeletedAt(value: string) {
    return new Date(value).toLocaleString('en', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    });
}

export default function Reservation({ reservations = emptyPaginated, trashedReservations = [], filters = { search: '', sort: 'created_at', direction: 'asc' } }: Props) {
    const { auth } = usePage().props;
    const isAdmin = auth?.user?.role === 'admin';

    const [activeTab, setActiveTab] = useState<'active' | 'trashed'>('active');
    const [search, setSearch] = useState(filters.search);
    const [sort, setSort] = useState(filters.sort);
    const [direction, setDirection] = useState<'asc' | 'desc'>(filters.direction);

    const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; reservationId: number | null }>({ open: false, reservationId: null });
    const [restoreDialog, setRestoreDialog] = useState<{ open: boolean; reservationId: number | null }>({ open: false, reservationId: null });
    const [cancelDialog, setCancelDialog] = useState<{ open: boolean; reservationId: number | null }>({ open: false, reservationId: null });
    const [processingAction, setProcessingAction] = useState<{ type: 'delete' | 'restore' | 'cancel'; id: number } | null>(null);

    const mounted = useRef(false);

    useEffect(() => {
        if (!mounted.current) { mounted.current = true; return; }
        const timer = setTimeout(() => {
            router.get('/admin/manage-reservations', { search, sort, direction }, { preserveScroll: true, preserveState: true, replace: true });
        }, 300);
        return () => clearTimeout(timer);
    }, [search]);

    function handleSort(newSort: string, newDirection: 'asc' | 'desc') {
        setSort(newSort);
        setDirection(newDirection);
        router.get('/admin/manage-reservations', { search, sort: newSort, direction: newDirection }, { preserveScroll: true, preserveState: true, replace: true });
    }

    const handleDelete = () => {
        if (!deleteDialog.reservationId) return;
        setProcessingAction({ type: 'delete', id: deleteDialog.reservationId });
        router.delete(`/admin/manage-reservations/${deleteDialog.reservationId}`, {
            preserveScroll: true,
            onFinish: () => setProcessingAction(null),
            onSuccess: () => setDeleteDialog({ open: false, reservationId: null }),
        });
    };

    const handleRestore = () => {
        if (!restoreDialog.reservationId) return;
        setProcessingAction({ type: 'restore', id: restoreDialog.reservationId });
        router.post(`/admin/manage-reservations/${restoreDialog.reservationId}/restore`, {}, {
            preserveScroll: true,
            onFinish: () => setProcessingAction(null),
            onSuccess: () => setRestoreDialog({ open: false, reservationId: null }),
        });
    };

    const handleCancel = () => {
        if (!cancelDialog.reservationId) return;
        setProcessingAction({ type: 'cancel', id: cancelDialog.reservationId });
        router.patch(`/admin/manage-reservations/${cancelDialog.reservationId}/cancel`, {}, {
            preserveScroll: true,
            onFinish: () => setProcessingAction(null),
            onSuccess: () => setCancelDialog({ open: false, reservationId: null }),
        });
    };

    const isDeleting = (id: number) => processingAction?.type === 'delete' && processingAction.id === id;
    const isRestoring = (id: number) => processingAction?.type === 'restore' && processingAction.id === id;
    const isCancelling = (id: number) => processingAction?.type === 'cancel' && processingAction.id === id;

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
                    {isAdmin && (
                        <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-3 sm:px-6">
                            <button
                                onClick={() => setActiveTab('active')}
                                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                                    activeTab === 'active' ? 'bg-primary text-white' : 'text-slate-600 hover:bg-slate-100'
                                }`}
                            >
                                Active ({reservations.total})
                            </button>
                            <button
                                onClick={() => setActiveTab('trashed')}
                                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                                    activeTab === 'trashed' ? 'bg-primary text-white' : 'text-slate-600 hover:bg-slate-100'
                                }`}
                            >
                                Trashed ({trashedReservations.length})
                            </button>
                        </div>
                    )}

                    {activeTab === 'active' && (
                        <TableControls
                            search={search}
                            onSearch={setSearch}
                            sortOptions={SORT_OPTIONS}
                            sort={sort}
                            direction={direction}
                            onSort={handleSort}
                        />
                    )}

                    <TableShell>
                        <TableHead>
                            {activeTab === 'active' ? (
                                <>
                                    <th className="px-5 py-3.5 sm:px-6">PASSENGER</th>
                                    <th className="px-5 py-3.5 sm:px-6">SCHEDULE</th>
                                    <th className="px-5 py-3.5 sm:px-6">SEAT</th>
                                    <th className="px-5 py-3.5 sm:px-6">DATE</th>
                                    <th className="px-5 py-3.5 sm:px-6">STATUS</th>
                                    <th className="px-5 py-3.5 sm:px-6">ACTIONS</th>
                                </>
                            ) : (
                                <>
                                    <th className="px-5 py-3.5 sm:px-6">PASSENGER</th>
                                    <th className="px-5 py-3.5 sm:px-6">SCHEDULE</th>
                                    <th className="px-5 py-3.5 sm:px-6">DATE</th>
                                    <th className="px-5 py-3.5 sm:px-6">STATUS</th>
                                    <th className="px-5 py-3.5 sm:px-6">DELETED AT</th>
                                    <th className="px-5 py-3.5 sm:px-6">ACTIONS</th>
                                </>
                            )}
                        </TableHead>
                        <tbody className="divide-y divide-slate-100">
                            {activeTab === 'active' ? (
                                reservations.data.length ? (
                                    reservations.data.map((reservation) => (
                                        <tr key={reservation.reservation_id} className="text-slate-600">
                                            <TableCell>
                                                <span className="font-semibold text-slate-900">
                                                    {reservation.passenger_name}
                                                </span>
                                                <span className="mt-0.5 block text-xs text-slate-400">
                                                    {reservation.contact_information}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                {reservation.schedule?.route && (
                                                    <span className="text-xs text-slate-400">
                                                        {reservation.schedule.route.route_name || `${reservation.schedule.route.departure_location} → ${reservation.schedule.route.destination}`}
                                                    </span>
                                                )}
                                                {reservation.schedule?.bus && (
                                                    <span className="ml-1 block text-xs text-slate-400">
                                                        Bus {reservation.schedule.bus.bus_number}
                                                    </span>
                                                )}
                                            </TableCell>
                                            <TableCell>Seat {reservation.seat_number}</TableCell>
                                            <TableCell>
                                                {dateToString(new Date(`${reservation.reservation_date}T00:00:00`))}
                                            </TableCell>
                                            <TableCell>
                                                <StatusPill status={reservation.status} />
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-col items-start gap-2">
                                                    {reservation.status === 'pending' && (
                                                        <Form action={`/admin/manage-reservations/${reservation.reservation_id}/approve`} method="patch">
                                                            <Button type="submit" size="sm">Approve</Button>
                                                        </Form>
                                                    )}
                                                    {reservation.status !== 'cancelled' && (
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => setCancelDialog({ open: true, reservationId: reservation.reservation_id })}
                                                            disabled={isCancelling(reservation.reservation_id)}
                                                        >
                                                            <Ban className="mr-1.5 size-3.5" />
                                                            {isCancelling(reservation.reservation_id) ? 'Cancelling…' : 'Cancel'}
                                                        </Button>
                                                    )}
                                                    <details>
                                                        <summary className="cursor-pointer text-xs font-medium text-primary">Edit</summary>
                                                        <Form action={`/admin/manage-reservations/${reservation.reservation_id}`} method="patch" className="mt-3 min-w-56 space-y-3">
                                                            <Input className={inputClass} name="passenger_name" defaultValue={reservation.passenger_name} required />
                                                            <Input className={inputClass} name="contact_information" defaultValue={reservation.contact_information} required />
                                                            <Input className={inputClass} name="seat_number" type="number" min="1" defaultValue={reservation.seat_number} required />
                                                            <Button type="submit" size="sm">Save changes</Button>
                                                        </Form>
                                                    </details>
                                                    <Button
                                                        variant="destructive"
                                                        size="sm"
                                                        onClick={() => setDeleteDialog({ open: true, reservationId: reservation.reservation_id })}
                                                        disabled={isDeleting(reservation.reservation_id)}
                                                    >
                                                        <Trash2 className="mr-1.5 size-3.5" />
                                                        {isDeleting(reservation.reservation_id) ? 'Deleting…' : 'Delete'}
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-12 text-center text-sm text-slate-500">
                                            No reservations found.
                                        </td>
                                    </tr>
                                )
                            ) : (
                                trashedReservations.length ? (
                                    trashedReservations.map((reservation) => (
                                        <tr key={reservation.reservation_id} className="text-slate-600">
                                            <TableCell>
                                                <span className="font-semibold text-slate-900">{reservation.passenger_name}</span>
                                                <span className="mt-0.5 block text-xs text-slate-400">Seat {reservation.seat_number}</span>
                                            </TableCell>
                                            <TableCell>#{reservation.schedule_id}</TableCell>
                                            <TableCell>{dateToString(new Date(`${reservation.reservation_date}T00:00:00`))}</TableCell>
                                            <TableCell><StatusPill status={reservation.status} /></TableCell>
                                            <TableCell>{formatDeletedAt(reservation.deleted_at)}</TableCell>
                                            <TableCell>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => setRestoreDialog({ open: true, reservationId: reservation.reservation_id })}
                                                    disabled={isRestoring(reservation.reservation_id)}
                                                >
                                                    <RotateCcw className="mr-1.5 size-3.5" />
                                                    {isRestoring(reservation.reservation_id) ? 'Restoring…' : 'Restore'}
                                                </Button>
                                            </TableCell>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-12 text-center text-sm text-slate-500">
                                            No trashed reservations.
                                        </td>
                                    </tr>
                                )
                            )}
                        </tbody>
                    </TableShell>

                    {activeTab === 'active' && (
                        <Pagination
                            links={reservations.links}
                            currentPage={reservations.current_page}
                            lastPage={reservations.last_page}
                            total={reservations.total}
                            from={reservations.from}
                            to={reservations.to}
                        />
                    )}
                </AdminPanel>
            </AdminPage>

            <ConfirmActionDialog
                open={deleteDialog.open}
                onOpenChange={(open) => setDeleteDialog({ open, reservationId: deleteDialog.reservationId })}
                title="Delete reservation"
                description="This will move the reservation to trash. If it was pending or confirmed, the seat will be released."
                confirmLabel="Move to trash"
                processing={isDeleting(deleteDialog.reservationId ?? 0)}
                onConfirm={handleDelete}
            />
            <ConfirmActionDialog
                open={restoreDialog.open}
                onOpenChange={(open) => setRestoreDialog({ open, reservationId: restoreDialog.reservationId })}
                title="Restore reservation"
                description="This will restore the reservation. The seat must be available on the schedule."
                confirmLabel="Restore"
                confirmVariant="default"
                processing={isRestoring(restoreDialog.reservationId ?? 0)}
                onConfirm={handleRestore}
            />
            <ConfirmActionDialog
                open={cancelDialog.open}
                onOpenChange={(open) => setCancelDialog({ open, reservationId: cancelDialog.reservationId })}
                title="Cancel reservation"
                description="This will cancel the reservation and release the seat back to available inventory."
                confirmLabel="Cancel reservation"
                confirmVariant="default"
                processing={isCancelling(cancelDialog.reservationId ?? 0)}
                onConfirm={handleCancel}
            />
        </>
    );
}
