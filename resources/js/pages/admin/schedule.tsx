import { Form, Head, router, usePage } from '@inertiajs/react';
import { CalendarDays, Plus, Trash2, RotateCcw } from 'lucide-react';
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
import { SelectNative } from '@/components/ui/select';
import { store } from '@/actions/App/Http/Controllers/Admin/ScheduleController';
import { ConfirmActionDialog } from '@/components/confirm-action-dialog';
import { useState, useEffect, useRef } from 'react';

interface ScheduleObject {
    schedule_id: number;
    bus_id: number;
    route_id: number;
    departure_date: string;
    departure_time: string;
    available_seats: number;
    fare: number | string;
    bus?: { bus_number: number } | null;
    route?: { route_name: string } | null;
}

interface BusObject {
    bus_id: number;
    bus_number: number;
}

interface RouteObject {
    route_id: number;
    route_name: string;
}

interface TrashedScheduleObject {
    schedule_id: number;
    departure_date: string;
    deleted_at: string;
}

interface PaginatedResult<Schedule> {
    data: Schedule[];
    current_page: number;
    last_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: { url: string | null; label: string; active: boolean }[];
}

interface Props {
    schedules?: PaginatedResult<ScheduleObject>;
    buses?: BusObject[];
    routes?: RouteObject[];
    trashedSchedules?: TrashedScheduleObject[];
    filters?: { search: string; sort: string; direction: 'asc' | 'desc' };
}

const emptyPaginated: PaginatedResult<ScheduleObject> = {
    data: [], total: 0, current_page: 1, last_page: 1, from: null, to: null, links: [],
};

const inputClass =
    'h-10 rounded-lg border-slate-200 bg-white text-sm shadow-none focus-visible:ring-primary/20';

const SORT_OPTIONS = [
    { value: 'departure_date', label: 'Date' },
    { value: 'departure_time', label: 'Time' },
    { value: 'available_seats', label: 'Seats' },
    { value: 'fare', label: 'Fare' },
];

function formatDate(value: string) {
    return new Date(`${value}T00:00:00`).toLocaleDateString('en', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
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

function formatDeletedAt(value: string) {
    return new Date(value).toLocaleString('en', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    });
}

export default function Schedule({
    schedules = emptyPaginated,
    buses = [],
    routes = [],
    trashedSchedules = [],
    filters = { search: '', sort: 'departure_date', direction: 'asc' },
}: Props) {
    const { auth } = usePage().props;
    const isAdmin = auth?.user?.role === 'admin';

    const [activeTab, setActiveTab] = useState<'active' | 'trashed'>('active');
    const [search, setSearch] = useState(filters.search);
    const [sort, setSort] = useState(filters.sort);
    const [direction, setDirection] = useState<'asc' | 'desc'>(filters.direction);

    const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; scheduleId: number | null }>({ open: false, scheduleId: null });
    const [restoreDialog, setRestoreDialog] = useState<{ open: boolean; scheduleId: number | null }>({ open: false, scheduleId: null });
    const [processingAction, setProcessingAction] = useState<{ type: 'delete' | 'restore'; id: number } | null>(null);

    const mounted = useRef(false);

    useEffect(() => {
        if (!mounted.current) { mounted.current = true; return; }
        const timer = setTimeout(() => {
            router.get('/admin/manage-schedules', { search, sort, direction }, { preserveScroll: true, preserveState: true, replace: true });
        }, 300);
        return () => clearTimeout(timer);
    }, [search]);

    function handleSort(newSort: string, newDirection: 'asc' | 'desc') {
        setSort(newSort);
        setDirection(newDirection);
        router.get('/admin/manage-schedules', { search, sort: newSort, direction: newDirection }, { preserveScroll: true, preserveState: true, replace: true });
    }

    const handleDelete = () => {
        if (!deleteDialog.scheduleId) return;
        setProcessingAction({ type: 'delete', id: deleteDialog.scheduleId });
        router.delete(`/admin/manage-schedules/${deleteDialog.scheduleId}`, {
            preserveScroll: true,
            onFinish: () => setProcessingAction(null),
            onSuccess: () => setDeleteDialog({ open: false, scheduleId: null }),
        });
    };

    const handleRestore = () => {
        if (!restoreDialog.scheduleId) return;
        setProcessingAction({ type: 'restore', id: restoreDialog.scheduleId });
        router.post(`/admin/manage-schedules/${restoreDialog.scheduleId}/restore`, {}, {
            preserveScroll: true,
            onFinish: () => setProcessingAction(null),
            onSuccess: () => setRestoreDialog({ open: false, scheduleId: null }),
        });
    };

    const isDeleting = (id: number) => processingAction?.type === 'delete' && processingAction.id === id;
    const isRestoring = (id: number) => processingAction?.type === 'restore' && processingAction.id === id;

    return (
        <>
            <Head title="Schedules" />
            <AdminPage
                title="Trip schedules"
                description="Plan departures and keep seat availability current."
                action={
                    <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
                        <CalendarDays className="size-3.5" />
                        {schedules.total} scheduled trips
                    </span>
                }
            >
                <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(310px,0.8fr)]">
                    <AdminPanel
                        title={isAdmin ? '' : 'Upcoming departures'}
                        description={isAdmin ? '' : 'Departure times and seat availability.'}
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
                                    Active ({schedules.total})
                                </button>
                                <button
                                    onClick={() => setActiveTab('trashed')}
                                    className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                                        activeTab === 'trashed' ? 'bg-primary text-white' : 'text-slate-600 hover:bg-slate-100'
                                    }`}
                                >
                                    Trashed ({trashedSchedules.length})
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
                                <th className="px-5 py-3.5 sm:px-6">Schedule</th>
                                <th className="px-5 py-3.5 sm:px-6">Bus</th>
                                <th className="px-5 py-3.5 sm:px-6">Route</th>
                                <th className="px-5 py-3.5 sm:px-6">Departure</th>
                                <th className="px-5 py-3.5 sm:px-6">Seats</th>
                                <th className="px-5 py-3.5 sm:px-6">Fare</th>
                                <th className="px-5 py-3.5 sm:px-6">Actions</th>
                            </TableHead>
                            <tbody className="divide-y divide-slate-100">
                                {activeTab === 'active' ? (
                                    schedules.data.length ? (
                                        schedules.data.map((schedule) => (
                                            <tr key={schedule.schedule_id} className="text-slate-600">
                                                <TableCell>
                                                    <span className="font-semibold text-slate-900">
                                                        #{schedule.schedule_id}
                                                    </span>
                                                </TableCell>
                                                <TableCell>
                                                    Bus {schedule.bus?.bus_number ?? schedule.bus_id}
                                                </TableCell>
                                                <TableCell>
                                                    {schedule.route?.route_name ?? `Route ${schedule.route_id}`}
                                                </TableCell>
                                                <TableCell>
                                                    <span className="font-medium text-slate-800">
                                                        {formatDate(schedule.departure_date)}
                                                    </span>
                                                    <span className="mt-0.5 block text-xs text-slate-400">
                                                        {formatTime(schedule.departure_time)}
                                                    </span>
                                                </TableCell>
                                                <TableCell>
                                                    <span className="font-semibold text-slate-800">
                                                        {schedule.available_seats}
                                                    </span>
                                                    <span className="ml-1 text-xs text-slate-400">left</span>
                                                </TableCell>
                                                <TableCell>
                                                    ₱{Number(schedule.fare).toFixed(2)}
                                                </TableCell>
                                                <TableCell>
                                                    <details>
                                                        <summary className="cursor-pointer font-medium text-primary">
                                                            Edit
                                                        </summary>
                                                        <Form
                                                            action={`/admin/manage-schedules/${schedule.schedule_id}`}
                                                            method="patch"
                                                            className="mt-3 min-w-64 space-y-3"
                                                        >
                                                            <SelectNative name="bus_id" defaultValue={schedule.bus_id} className={inputClass} required>
                                                                {buses.map((bus) => (
                                                                    <option key={bus.bus_id} value={bus.bus_id}>
                                                                        Bus {bus.bus_number}
                                                                    </option>
                                                                ))}
                                                            </SelectNative>
                                                            <SelectNative name="route_id" defaultValue={schedule.route_id} className={inputClass} required>
                                                                {routes.map((route) => (
                                                                    <option key={route.route_id} value={route.route_id}>
                                                                        {route.route_name}
                                                                    </option>
                                                                ))}
                                                            </SelectNative>
                                                            <Input className={inputClass} name="departure_date" type="date" defaultValue={schedule.departure_date} required />
                                                            <Input className={inputClass} name="departure_time" type="time" defaultValue={schedule.departure_time.slice(0, 5)} required />
                                                            <Input className={inputClass} name="available_seats" type="number" min="0" defaultValue={schedule.available_seats} required />
                                                            <Input className={inputClass} name="fare" type="number" min="0" step="0.01" defaultValue={schedule.fare} required />
                                                            <Button type="submit" size="sm">Save changes</Button>
                                                        </Form>
                                                    </details>
                                                    <Button
                                                        variant="destructive"
                                                        size="sm"
                                                        className="mt-2"
                                                        onClick={() => setDeleteDialog({ open: true, scheduleId: schedule.schedule_id })}
                                                    >
                                                        <Trash2 className="mr-1.5 size-3.5" />
                                                        Delete
                                                    </Button>
                                                </TableCell>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={7} className="px-6 py-12 text-center text-sm text-slate-500">
                                                No trips found.
                                            </td>
                                        </tr>
                                    )
                                ) : (
                                    trashedSchedules.length ? (
                                        trashedSchedules.map((schedule) => (
                                            <tr key={schedule.schedule_id} className="text-slate-600">
                                                <TableCell>
                                                    <span className="font-semibold text-slate-900">#{schedule.schedule_id}</span>
                                                </TableCell>
                                                <TableCell>—</TableCell>
                                                <TableCell>—</TableCell>
                                                <TableCell>{formatDate(schedule.departure_date)}</TableCell>
                                                <TableCell>—</TableCell>
                                                <TableCell>{formatDeletedAt(schedule.deleted_at)}</TableCell>
                                                <TableCell>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => setRestoreDialog({ open: true, scheduleId: schedule.schedule_id })}
                                                        disabled={isRestoring(schedule.schedule_id)}
                                                    >
                                                        <RotateCcw className="mr-1.5 size-3.5" />
                                                        {isRestoring(schedule.schedule_id) ? 'Restoring…' : 'Restore'}
                                                    </Button>
                                                </TableCell>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={7} className="px-6 py-12 text-center text-sm text-slate-500">
                                                No trashed schedules.
                                            </td>
                                        </tr>
                                    )
                                )}
                            </tbody>
                        </TableShell>

                        {activeTab === 'active' && (
                            <Pagination
                                links={schedules.links}
                                currentPage={schedules.current_page}
                                lastPage={schedules.last_page}
                                total={schedules.total}
                                from={schedules.from}
                                to={schedules.to}
                            />
                        )}
                    </AdminPanel>

                    <AdminPanel title="Create a schedule" description="Choose a bus, route, and departure time.">
                        <Form {...store.form()} resetOnSuccess className="space-y-4">
                            {({ processing, errors }) => (
                                <>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="bus_id">Bus</Label>
                                        <SelectNative id="bus_id" name="bus_id" required defaultValue="" className={inputClass}>
                                            <option value="" disabled>Select a bus</option>
                                            {buses.map((bus) => (
                                                <option key={bus.bus_id} value={bus.bus_id}>Bus {bus.bus_number}</option>
                                            ))}
                                        </SelectNative>
                                        <InputError message={errors.bus_id} />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="route_id">Route</Label>
                                        <SelectNative id="route_id" name="route_id" required defaultValue="" className={inputClass}>
                                            <option value="" disabled>Select a route</option>
                                            {routes.map((route) => (
                                                <option key={route.route_id} value={route.route_id}>{route.route_name}</option>
                                            ))}
                                        </SelectNative>
                                        <InputError message={errors.route_id} />
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1.5">
                                            <Label htmlFor="departure_date">Date</Label>
                                            <Input id="departure_date" className={inputClass} name="departure_date" type="date" required />
                                            <InputError message={errors.departure_date} />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label htmlFor="departure_time">Time</Label>
                                            <Input id="departure_time" className={inputClass} name="departure_time" type="time" required />
                                            <InputError message={errors.departure_time} />
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="available_seats">Available seats</Label>
                                        <Input id="available_seats" className={inputClass} name="available_seats" type="number" min="1" required />
                                        <InputError message={errors.available_seats} />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="fare">Fare per seat (PHP)</Label>
                                        <Input id="fare" className={inputClass} name="fare" type="number" min="0" step="0.01" required />
                                        <InputError message={errors.fare} />
                                    </div>
                                    {(!buses.length || !routes.length) && (
                                        <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
                                            Add at least one bus and one route before creating a schedule.
                                        </p>
                                    )}
                                    <Button type="submit" disabled={processing || !buses.length || !routes.length} className="mt-2 h-10 w-full rounded-lg">
                                        <Plus className="size-4" /> {processing ? 'Saving schedule…' : 'Add schedule'}
                                    </Button>
                                </>
                            )}
                        </Form>
                    </AdminPanel>
                </div>
            </AdminPage>

            <ConfirmActionDialog
                open={deleteDialog.open}
                onOpenChange={(open) => setDeleteDialog({ open, scheduleId: deleteDialog.scheduleId })}
                title="Delete schedule"
                description="This will move the schedule to trash. You can restore it later unless it has pending or confirmed reservations."
                confirmLabel="Move to trash"
                processing={isDeleting(deleteDialog.scheduleId ?? 0)}
                onConfirm={handleDelete}
            />
            <ConfirmActionDialog
                open={restoreDialog.open}
                onOpenChange={(open) => setRestoreDialog({ open, scheduleId: restoreDialog.scheduleId })}
                title="Restore schedule"
                description="This will restore the schedule. Its bus and route must not be deleted."
                confirmLabel="Restore"
                confirmVariant="default"
                processing={isRestoring(restoreDialog.scheduleId ?? 0)}
                onConfirm={handleRestore}
            />
        </>
    );
}
