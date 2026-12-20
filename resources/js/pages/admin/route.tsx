import { Form, Head, router, usePage } from '@inertiajs/react';
import { ArrowRight, Plus, Route as RouteIcon, Trash2, RotateCcw } from 'lucide-react';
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
import { store } from '@/actions/App/Http/Controllers/Admin/RouteController';
import { ConfirmActionDialog } from '@/components/confirm-action-dialog';
import { useState, useEffect, useRef } from 'react';

interface RouteObject {
    route_id: number;
    route_name: string;
    departure_location: string;
    destination: string;
    distance: number;
    duration: number;
}

interface TrashedRouteObject {
    route_id: number;
    route_name: string;
    deleted_at: string;
}

interface PaginatedResult<Route> {
    data: Route[];
    current_page: number;
    last_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: { url: string | null; label: string; active: boolean }[];
}

interface Props {
    routes?: PaginatedResult<RouteObject>;
    trashedRoutes?: TrashedRouteObject[];
    filters?: { search: string; sort: string; direction: 'asc' | 'desc' };
}

const emptyPaginated: PaginatedResult<RouteObject> = {
    data: [], total: 0, current_page: 1, last_page: 1, from: null, to: null, links: [],
};

const inputClass =
    'h-10 rounded-lg border-slate-200 bg-white text-sm shadow-none focus-visible:ring-primary/20';

const SORT_OPTIONS = [
    { value: 'route_name', label: 'Route name' },
    { value: 'departure_location', label: 'From' },
    { value: 'destination', label: 'To' },
    { value: 'distance', label: 'Distance' },
    { value: 'duration', label: 'Duration' },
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

export default function Route({ routes = emptyPaginated, trashedRoutes = [], filters = { search: '', sort: 'route_name', direction: 'asc' } }: Props) {
    const { auth } = usePage().props;
    const isAdmin = auth?.user?.role === 'admin';

    const [activeTab, setActiveTab] = useState<'active' | 'trashed'>('active');
    const [search, setSearch] = useState(filters.search);
    const [sort, setSort] = useState(filters.sort);
    const [direction, setDirection] = useState<'asc' | 'desc'>(filters.direction);

    const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; routeId: number | null }>({ open: false, routeId: null });
    const [restoreDialog, setRestoreDialog] = useState<{ open: boolean; routeId: number | null }>({ open: false, routeId: null });
    const [processingAction, setProcessingAction] = useState<{ type: 'delete' | 'restore'; id: number } | null>(null);

    const mounted = useRef(false);

    useEffect(() => {
        if (!mounted.current) { mounted.current = true; return; }
        const timer = setTimeout(() => {
            router.get('/admin/manage-routes', { search, sort, direction }, { preserveScroll: true, preserveState: true, replace: true });
        }, 300);
        return () => clearTimeout(timer);
    }, [search]);

    function handleSort(newSort: string, newDirection: 'asc' | 'desc') {
        setSort(newSort);
        setDirection(newDirection);
        router.get('/admin/manage-routes', { search, sort: newSort, direction: newDirection }, { preserveScroll: true, preserveState: true, replace: true });
    }

    const handleDelete = () => {
        if (!deleteDialog.routeId) return;
        setProcessingAction({ type: 'delete', id: deleteDialog.routeId });
        router.delete(`/admin/manage-routes/${deleteDialog.routeId}`, {
            preserveScroll: true,
            onFinish: () => setProcessingAction(null),
            onSuccess: () => setDeleteDialog({ open: false, routeId: null }),
        });
    };

    const handleRestore = () => {
        if (!restoreDialog.routeId) return;
        setProcessingAction({ type: 'restore', id: restoreDialog.routeId });
        router.post(`/admin/manage-routes/${restoreDialog.routeId}/restore`, {}, {
            preserveScroll: true,
            onFinish: () => setProcessingAction(null),
            onSuccess: () => setRestoreDialog({ open: false, routeId: null }),
        });
    };

    const isDeleting = (id: number) => processingAction?.type === 'delete' && processingAction.id === id;
    const isRestoring = (id: number) => processingAction?.type === 'restore' && processingAction.id === id;

    return (
        <>
            <Head title="Routes" />
            <AdminPage
                title="Route directory"
                description="Build and maintain the journeys available to your passengers."
                action={
                    <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
                        <RouteIcon className="size-3.5" />
                        {routes.total}{' '}
                        {routes.total === 1 ? 'route' : 'routes'}
                    </span>
                }
            >
                <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(310px,0.8fr)]">
                    <AdminPanel
                        title={isAdmin ? '' : 'Available routes'}
                        description={isAdmin ? '' : 'Origin, destination, and estimated trip details.'}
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
                                    Active ({routes.total})
                                </button>
                                <button
                                    onClick={() => setActiveTab('trashed')}
                                    className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                                        activeTab === 'trashed' ? 'bg-primary text-white' : 'text-slate-600 hover:bg-slate-100'
                                    }`}
                                >
                                    Trashed ({trashedRoutes.length})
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
                                <th className="px-5 py-3.5 sm:px-6">Route</th>
                                <th className="px-5 py-3.5 sm:px-6">Journey</th>
                                <th className="px-5 py-3.5 sm:px-6">Distance</th>
                                <th className="px-5 py-3.5 sm:px-6">Duration</th>
                                <th className="px-5 py-3.5 sm:px-6">Actions</th>
                            </TableHead>
                            <tbody className="divide-y divide-slate-100">
                                {activeTab === 'active' ? (
                                    routes.data.length ? (
                                        routes.data.map((route) => (
                                            <tr key={route.route_id} className="text-slate-600">
                                                <TableCell>
                                                    <span className="font-semibold text-slate-900">
                                                        {route.route_name}
                                                    </span>
                                                    <span className="mt-0.5 block text-xs text-slate-400">
                                                        Route #{route.route_id}
                                                    </span>
                                                </TableCell>
                                                <TableCell>
                                                    <span className="font-medium text-slate-800">
                                                        {route.departure_location}
                                                    </span>
                                                    <ArrowRight className="mx-2 inline size-3.5 text-primary" />
                                                    <span>{route.destination}</span>
                                                </TableCell>
                                                <TableCell>{route.distance} km</TableCell>
                                                <TableCell>{route.duration} hrs</TableCell>
                                                <TableCell>
                                                    <details>
                                                        <summary className="cursor-pointer font-medium text-primary">
                                                            Edit
                                                        </summary>
                                                        <Form
                                                            action={`/admin/manage-routes/${route.route_id}`}
                                                            method="patch"
                                                            className="mt-3 min-w-64 space-y-3"
                                                        >
                                                            <Input className={inputClass} name="route_name" defaultValue={route.route_name} required />
                                                            <Input className={inputClass} name="departure_location" defaultValue={route.departure_location} required />
                                                            <Input className={inputClass} name="destination" defaultValue={route.destination} required />
                                                            <Input className={inputClass} name="distance" type="number" min="1" defaultValue={route.distance} required />
                                                            <Input className={inputClass} name="duration" type="number" min="1" defaultValue={route.duration} required />
                                                            <Button type="submit" size="sm">Save changes</Button>
                                                        </Form>
                                                    </details>
                                                    <Button
                                                        variant="destructive"
                                                        size="sm"
                                                        className="mt-2"
                                                        onClick={() => setDeleteDialog({ open: true, routeId: route.route_id })}
                                                    >
                                                        <Trash2 className="mr-1.5 size-3.5" />
                                                        Delete
                                                    </Button>
                                                </TableCell>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={5} className="px-6 py-12 text-center text-sm text-slate-500">
                                                No routes found.
                                            </td>
                                        </tr>
                                    )
                                ) : (
                                    trashedRoutes.length ? (
                                        trashedRoutes.map((route) => (
                                            <tr key={route.route_id} className="text-slate-600">
                                                <TableCell>
                                                    <span className="font-semibold text-slate-900">{route.route_name}</span>
                                                    <span className="mt-0.5 block text-xs text-slate-400">Route #{route.route_id}</span>
                                                </TableCell>
                                                <TableCell>—</TableCell>
                                                <TableCell>—</TableCell>
                                                <TableCell>{formatDeletedAt(route.deleted_at)}</TableCell>
                                                <TableCell>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => setRestoreDialog({ open: true, routeId: route.route_id })}
                                                        disabled={isRestoring(route.route_id)}
                                                    >
                                                        <RotateCcw className="mr-1.5 size-3.5" />
                                                        {isRestoring(route.route_id) ? 'Restoring…' : 'Restore'}
                                                    </Button>
                                                </TableCell>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={5} className="px-6 py-12 text-center text-sm text-slate-500">
                                                No trashed routes.
                                            </td>
                                        </tr>
                                    )
                                )}
                            </tbody>
                        </TableShell>

                        {activeTab === 'active' && (
                            <Pagination
                                links={routes.links}
                                currentPage={routes.current_page}
                                lastPage={routes.last_page}
                                total={routes.total}
                                from={routes.from}
                                to={routes.to}
                            />
                        )}
                    </AdminPanel>

                    <AdminPanel title="Create a route" description="Add a new path to your network.">
                        <Form {...store.form()} resetOnSuccess className="space-y-4">
                            {({ processing, errors }) => (
                                <>
                                    {[
                                        { id: 'route_name', label: 'Route name', placeholder: 'e.g. North Express', type: 'text' },
                                        { id: 'departure_location', label: 'From', placeholder: 'Departure city', type: 'text' },
                                        { id: 'destination', label: 'To', placeholder: 'Destination city', type: 'text' },
                                    ].map((field) => (
                                        <div key={field.id} className="space-y-1.5">
                                            <Label htmlFor={field.id}>{field.label}</Label>
                                            <Input id={field.id} className={inputClass} name={field.id} type={field.type} placeholder={field.placeholder} required />
                                            <InputError message={errors[field.id as keyof typeof errors]} />
                                        </div>
                                    ))}
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1.5">
                                            <Label htmlFor="distance">Distance (km)</Label>
                                            <Input id="distance" className={inputClass} name="distance" type="number" min="1" required />
                                            <InputError message={errors.distance} />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label htmlFor="duration">Hours</Label>
                                            <Input id="duration" className={inputClass} name="duration" type="number" min="1" required />
                                            <InputError message={errors.duration} />
                                        </div>
                                    </div>
                                    <Button type="submit" disabled={processing} className="mt-2 h-10 w-full rounded-lg">
                                        <Plus className="size-4" /> {processing ? 'Saving route…' : 'Add route'}
                                    </Button>
                                </>
                            )}
                        </Form>
                    </AdminPanel>
                </div>
            </AdminPage>

            <ConfirmActionDialog
                open={deleteDialog.open}
                onOpenChange={(open) => setDeleteDialog({ open, routeId: deleteDialog.routeId })}
                title="Delete route"
                description="This will move the route to trash. You can restore it later unless it has associated schedules."
                confirmLabel="Move to trash"
                processing={isDeleting(deleteDialog.routeId ?? 0)}
                onConfirm={handleDelete}
            />
            <ConfirmActionDialog
                open={restoreDialog.open}
                onOpenChange={(open) => setRestoreDialog({ open, routeId: restoreDialog.routeId })}
                title="Restore route"
                description="This will restore the route to the active directory."
                confirmLabel="Restore"
                confirmVariant="default"
                processing={isRestoring(restoreDialog.routeId ?? 0)}
                onConfirm={handleRestore}
            />
        </>
    );
}
