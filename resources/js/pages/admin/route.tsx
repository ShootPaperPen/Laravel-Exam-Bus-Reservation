import { Form, Head } from '@inertiajs/react';
import { ArrowRight, Plus, Route as RouteIcon } from 'lucide-react';
import InputError from '@/components/input-error';
import {
    AdminPage,
    AdminPanel,
    TableCell,
    TableHead,
    TableShell,
} from '@/components/admin-ui';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { store } from '@/actions/App/Http/Controllers/Admin/RouteController';

interface RouteObject {
    route_id: number;
    route_name: string;
    departure_location: string;
    destination: string;
    distance: number;
    duration: number;
}

interface Props {
    routes?: RouteObject[];
}

const inputClass =
    'h-10 rounded-lg border-slate-200 bg-white text-sm shadow-none focus-visible:ring-primary/20';

export default function Route({ routes = [] }: Props) {
    return (
        <>
            <Head title="Routes" />
            <AdminPage
                title="Route directory"
                description="Build and maintain the journeys available to your passengers."
                action={
                    <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
                        <RouteIcon className="size-3.5" />
                        {routes.length}{' '}
                        {routes.length === 1 ? 'route' : 'routes'}
                    </span>
                }
            >
                <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(310px,0.8fr)]">
                    <AdminPanel
                        title="Available routes"
                        description="Origin, destination, and estimated trip details."
                        bodyClassName="px-0 pb-0"
                    >
                        <TableShell>
                            <TableHead>
                                <th className="px-5 py-3.5 sm:px-6">Route</th>
                                <th className="px-5 py-3.5 sm:px-6">Journey</th>
                                <th className="px-5 py-3.5 sm:px-6">
                                    Distance
                                </th>
                                <th className="px-5 py-3.5 sm:px-6">
                                    Duration
                                </th>
                                <th className="px-5 py-3.5 sm:px-6">Actions</th>
                            </TableHead>
                            <tbody className="divide-y divide-slate-100">
                                {routes.length ? (
                                    routes.map((route) => (
                                        <tr
                                            key={route.route_id}
                                            className="text-slate-600"
                                        >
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
                                            <TableCell>
                                                {route.distance} km
                                            </TableCell>
                                            <TableCell>
                                                {route.duration} hrs
                                            </TableCell>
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
                                                        <Input
                                                            className={
                                                                inputClass
                                                            }
                                                            name="route_name"
                                                            defaultValue={
                                                                route.route_name
                                                            }
                                                            required
                                                        />
                                                        <Input
                                                            className={
                                                                inputClass
                                                            }
                                                            name="departure_location"
                                                            defaultValue={
                                                                route.departure_location
                                                            }
                                                            required
                                                        />
                                                        <Input
                                                            className={
                                                                inputClass
                                                            }
                                                            name="destination"
                                                            defaultValue={
                                                                route.destination
                                                            }
                                                            required
                                                        />
                                                        <Input
                                                            className={
                                                                inputClass
                                                            }
                                                            name="distance"
                                                            type="number"
                                                            min="1"
                                                            defaultValue={
                                                                route.distance
                                                            }
                                                            required
                                                        />
                                                        <Input
                                                            className={
                                                                inputClass
                                                            }
                                                            name="duration"
                                                            type="number"
                                                            min="1"
                                                            defaultValue={
                                                                route.duration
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
                                            </TableCell>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-6 py-12 text-center text-sm text-slate-500"
                                        >
                                            No routes have been added yet.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </TableShell>
                    </AdminPanel>

                    <AdminPanel
                        title="Create a route"
                        description="Add a new path to your network."
                    >
                        <Form
                            {...store.form()}
                            resetOnSuccess
                            className="space-y-4"
                        >
                            {({ processing, errors }) => (
                                <>
                                    {[
                                        {
                                            id: 'route_name',
                                            label: 'Route name',
                                            placeholder: 'e.g. North Express',
                                            type: 'text',
                                        },
                                        {
                                            id: 'departure_location',
                                            label: 'From',
                                            placeholder: 'Departure city',
                                            type: 'text',
                                        },
                                        {
                                            id: 'destination',
                                            label: 'To',
                                            placeholder: 'Destination city',
                                            type: 'text',
                                        },
                                    ].map((field) => (
                                        <div
                                            key={field.id}
                                            className="space-y-1.5"
                                        >
                                            <Label htmlFor={field.id}>
                                                {field.label}
                                            </Label>
                                            <Input
                                                id={field.id}
                                                className={inputClass}
                                                name={field.id}
                                                type={field.type}
                                                placeholder={field.placeholder}
                                                required
                                            />
                                            <InputError
                                                message={
                                                    errors[
                                                        field.id as keyof typeof errors
                                                    ]
                                                }
                                            />
                                        </div>
                                    ))}
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1.5">
                                            <Label htmlFor="distance">
                                                Distance (km)
                                            </Label>
                                            <Input
                                                id="distance"
                                                className={inputClass}
                                                name="distance"
                                                type="number"
                                                min="1"
                                                required
                                            />
                                            <InputError
                                                message={errors.distance}
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label htmlFor="duration">
                                                Hours
                                            </Label>
                                            <Input
                                                id="duration"
                                                className={inputClass}
                                                name="duration"
                                                type="number"
                                                min="1"
                                                required
                                            />
                                            <InputError
                                                message={errors.duration}
                                            />
                                        </div>
                                    </div>
                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        className="mt-2 h-10 w-full rounded-lg"
                                    >
                                        <Plus className="size-4" />
                                        {processing
                                            ? 'Saving route…'
                                            : 'Add route'}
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
