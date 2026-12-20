import { Form, Head, router, usePage } from '@inertiajs/react';
import { BusFront, Plus, Trash2, RotateCcw } from 'lucide-react';
import InputError from '@/components/input-error';
import {
    AdminPage,
    AdminPanel,
    TableCell,
    TableControls,
    TableHead,
    TableShell,
    Pagination,
} from '@/components/admin-ui';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { store } from '@/actions/App/Http/Controllers/Admin/BusController';
import { ConfirmActionDialog } from '@/components/confirm-action-dialog';
import { useState, useEffect, useRef } from 'react';

interface BusObject {
    bus_id: number;
    bus_number: number;
    seating_capacity: number;
    driver_name: string;
    departure_location: string | null;
    destination: string | null;
    departure_time: string | null;
    arrival_time: string | null;
    next_schedule?: {
        route?: {
            route_name: string;
            departure_location: string;
            destination: string;
        } | null;
        departure_date: string;
        departure_time: string;
    } | null;
}

interface TrashedBusObject {
    bus_id: number;
    bus_number: number;
    deleted_at: string;
}

interface PaginatedResult<Bus> {
    data: Bus[];
    current_page: number;
    last_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: { url: string | null; label: string; active: boolean }[];
}

interface Props {
    buses?: PaginatedResult<BusObject>;
    trashedBuses?: TrashedBusObject[];
    filters?: { search: string; sort: string; direction: 'asc' | 'desc' };
}

const emptyPaginated: PaginatedResult<BusObject> = {
    data: [], total: 0, current_page: 1, last_page: 1, from: null, to: null, links: [],
};

const inputClass =
    'h-10 rounded-lg border-slate-200 bg-white text-sm shadow-none focus-visible:ring-primary/20';

const SORT_OPTIONS = [
    { value: 'bus_number', label: 'Bus number' },
    { value: 'driver_name', label: 'Driver' },
    { value: 'seating_capacity', label: 'Capacity' },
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

function formatScheduleDateTime(schedule: { departure_date: string; departure_time: string } | null | undefined) {
    if (!schedule) return '—';
    return new Date(`${schedule.departure_date}T${schedule.departure_time}`).toLocaleString('en', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    });
}

function getRouteDisplay(bus: BusObject) {
    const route = bus.next_schedule?.route;
    if (route) {
        const name = route.route_name?.trim();
        if (name) {
            return <span className="text-slate-800">{name}</span>;
        }
        return (
            <>
                <span className="text-slate-800">{route.departure_location}</span>
                <span className="mx-1.5 text-slate-300">→</span>
                <span>{route.destination}</span>
            </>
        );
    }
    return <span className="italic text-slate-400">Unassigned</span>;
}

export default function Bus({ buses = emptyPaginated, trashedBuses = [], filters = { search: '', sort: 'bus_number', direction: 'asc' } }: Props) {
    const { auth } = usePage().props;
    const isAdmin = auth?.user?.role === 'admin';

    const [activeTab, setActiveTab] = useState<'active' | 'trashed'>('active');
    const [search, setSearch] = useState(filters.search);
    const [sort, setSort] = useState(filters.sort);
    const [direction, setDirection] = useState<'asc' | 'desc'>(filters.direction);

    const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; busId: number | null }>({ open: false, busId: null });
    const [restoreDialog, setRestoreDialog] = useState<{ open: boolean; busId: number | null }>({ open: false, busId: null });
    const [processingAction, setProcessingAction] = useState<{ type: 'delete' | 'restore'; id: number } | null>(null);

    const mounted = useRef(false);

    useEffect(() => {
        if (!mounted.current) { mounted.current = true; return; }
        const timer = setTimeout(() => {
            router.get('/admin/manage-buses', { search, sort, direction }, { preserveScroll: true, preserveState: true, replace: true });
        }, 300);
        return () => clearTimeout(timer);
    }, [search]);

    function handleSort(newSort: string, newDirection: 'asc' | 'desc') {
        setSort(newSort);
        setDirection(newDirection);
        router.get('/admin/manage-buses', { search, sort: newSort, direction: newDirection }, { preserveScroll: true, preserveState: true, replace: true });
    }

    const handleDelete = () => {
        if (!deleteDialog.busId) return;
        setProcessingAction({ type: 'delete', id: deleteDialog.busId });
        router.delete(`/admin/manage-buses/${deleteDialog.busId}`, {
            preserveScroll: true,
            onFinish: () => setProcessingAction(null),
            onSuccess: () => setDeleteDialog({ open: false, busId: null }),
        });
    };

    const handleRestore = () => {
        if (!restoreDialog.busId) return;
        setProcessingAction({ type: 'restore', id: restoreDialog.busId });
        router.post(`/admin/manage-buses/${restoreDialog.busId}/restore`, {}, {
            preserveScroll: true,
            onFinish: () => setProcessingAction(null),
            onSuccess: () => setRestoreDialog({ open: false, busId: null }),
        });
    };

    const isDeleting = (id: number) => processingAction?.type === 'delete' && processingAction.id === id;
    const isRestoring = (id: number) => processingAction?.type === 'restore' && processingAction.id === id;

    return (
        <>
            <Head title="Buses" />
            <AdminPage
                title="Fleet management"
                description="Keep your vehicles, capacity, and operating details up to date."
                action={
                    <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
                        <BusFront className="size-3.5" />
                        {buses.total}{' '}
                        {buses.total === 1 ? 'vehicle' : 'vehicles'}
                    </span>
                }
            >
                <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(310px,0.8fr)]">
                    <AdminPanel
                        title={isAdmin ? '' : 'Your buses'}
                        description={isAdmin ? '' : 'Fleet details and assigned drivers.'}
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
                                    Active ({buses.total})
                                </button>
                                <button
                                    onClick={() => setActiveTab('trashed')}
                                    className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                                        activeTab === 'trashed' ? 'bg-primary text-white' : 'text-slate-600 hover:bg-slate-100'
                                    }`}
                                >
                                    Trashed ({trashedBuses.length})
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
                                <th className="px-5 py-3.5 sm:px-6">Bus</th>
                                <th className="px-5 py-3.5 sm:px-6">Driver</th>
                                <th className="px-5 py-3.5 sm:px-6">Route</th>
                                <th className="px-5 py-3.5 sm:px-6">Capacity</th>
                                <th className="px-5 py-3.5 sm:px-6">Next departure</th>
                                <th className="px-5 py-3.5 sm:px-6">Actions</th>
                            </TableHead>
                            <tbody className="divide-y divide-slate-100">
                                {activeTab === 'active' ? (
                                    buses.data.length ? (
                                        buses.data.map((bus) => (
                                            <tr key={bus.bus_id} className="text-slate-600">
                                                <TableCell>
                                                    <span className="font-semibold text-slate-900">
                                                        Bus {bus.bus_number}
                                                    </span>
                                                    <span className="mt-0.5 block text-xs text-slate-400">
                                                        ID {bus.bus_id}
                                                    </span>
                                                </TableCell>
                                                <TableCell>{bus.driver_name}</TableCell>
                                                <TableCell>{getRouteDisplay(bus)}</TableCell>
                                                <TableCell>{bus.seating_capacity} seats</TableCell>
                                                <TableCell>{formatScheduleDateTime(bus.next_schedule)}</TableCell>
                                                <TableCell>
                                                    <details>
                                                        <summary className="cursor-pointer font-medium text-primary">
                                                            Edit
                                                        </summary>
                                                        <Form
                                                            action={`/admin/manage-buses/${bus.bus_id}`}
                                                            method="patch"
                                                            className="mt-3 min-w-64 space-y-3"
                                                        >
                                                            <Input className={inputClass} name="bus_number" type="number" min="1" defaultValue={bus.bus_number} required />
                                                            <Input className={inputClass} name="seating_capacity" type="number" min="1" defaultValue={bus.seating_capacity} required />
                                                            <Input className={inputClass} name="driver_name" defaultValue={bus.driver_name} required />
                                                            <Button type="submit" size="sm">Save changes</Button>
                                                        </Form>
                                                    </details>
                                                    <Button
                                                        variant="destructive"
                                                        size="sm"
                                                        className="mt-2"
                                                        onClick={() => setDeleteDialog({ open: true, busId: bus.bus_id })}
                                                    >
                                                        <Trash2 className="mr-1.5 size-3.5" />
                                                        Delete
                                                    </Button>
                                                </TableCell>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-12 text-center text-sm text-slate-500">
                                                No buses found.
                                            </td>
                                        </tr>
                                    )
                                ) : (
                                    trashedBuses.length ? (
                                        trashedBuses.map((bus) => (
                                            <tr key={bus.bus_id} className="text-slate-600">
                                                <TableCell>
                                                    <span className="font-semibold text-slate-900">Bus {bus.bus_number}</span>
                                                    <span className="mt-0.5 block text-xs text-slate-400">ID {bus.bus_id}</span>
                                                </TableCell>
                                                <TableCell>—</TableCell>
                                                <TableCell>—</TableCell>
                                                <TableCell>—</TableCell>
                                                <TableCell>{formatDeletedAt(bus.deleted_at)}</TableCell>
                                                <TableCell>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => setRestoreDialog({ open: true, busId: bus.bus_id })}
                                                        disabled={isRestoring(bus.bus_id)}
                                                    >
                                                        <RotateCcw className="mr-1.5 size-3.5" />
                                                        {isRestoring(bus.bus_id) ? 'Restoring…' : 'Restore'}
                                                    </Button>
                                                </TableCell>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-12 text-center text-sm text-slate-500">
                                                No trashed buses.
                                            </td>
                                        </tr>
                                    )
                                )}
                            </tbody>
                        </TableShell>

                        {activeTab === 'active' && (
                            <Pagination
                                links={buses.links}
                                currentPage={buses.current_page}
                                lastPage={buses.last_page}
                                total={buses.total}
                                from={buses.from}
                                to={buses.to}
                            />
                        )}
                    </AdminPanel>

                    <AdminPanel title="Add a bus" description="Enter the vehicle and driver information.">
                        <Form {...store.form()} resetOnSuccess className="space-y-4">
                            {({ processing, errors }) => (
                                <>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1.5">
                                            <Label htmlFor="bus_number">Bus number</Label>
                                            <Input id="bus_number" className={inputClass} name="bus_number" type="number" min="1" required />
                                            <InputError message={errors.bus_number} />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label htmlFor="seating_capacity">Seats</Label>
                                            <Input id="seating_capacity" className={inputClass} name="seating_capacity" type="number" min="1" required />
                                            <InputError message={errors.seating_capacity} />
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="driver_name">Driver name</Label>
                                        <Input id="driver_name" className={inputClass} name="driver_name" placeholder="Full name" required />
                                        <InputError message={errors.driver_name} />
                                    </div>
                                    <Button type="submit" disabled={processing} className="mt-2 h-10 w-full rounded-lg">
                                        <Plus className="size-4" /> {processing ? 'Saving bus…' : 'Add bus'}
                                    </Button>
                                </>
                            )}
                        </Form>
                    </AdminPanel>
                </div>
            </AdminPage>

            <ConfirmActionDialog
                open={deleteDialog.open}
                onOpenChange={(open) => setDeleteDialog({ open, busId: deleteDialog.busId })}
                title="Delete bus"
                description="This will move the bus to trash. You can restore it later unless it has associated schedules."
                confirmLabel="Move to trash"
                processing={isDeleting(deleteDialog.busId ?? 0)}
                onConfirm={handleDelete}
            />
            <ConfirmActionDialog
                open={restoreDialog.open}
                onOpenChange={(open) => setRestoreDialog({ open, busId: restoreDialog.busId })}
                title="Restore bus"
                description="This will restore the bus to the active fleet. The bus number must not be in use by another active bus."
                confirmLabel="Restore"
                confirmVariant="default"
                processing={isRestoring(restoreDialog.busId ?? 0)}
                onConfirm={handleRestore}
            />
        </>
    );
}
