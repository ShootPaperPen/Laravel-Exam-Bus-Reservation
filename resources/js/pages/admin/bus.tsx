import { Form, Head } from '@inertiajs/react';
import { BusFront, Plus } from 'lucide-react';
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
import { store } from '@/actions/App/Http/Controllers/Admin/BusController';

interface BusObject {
    bus_id: number;
    bus_number: number;
    seating_capacity: number;
    driver_name: string;
    departure_location: string;
    destination: string;
    departure_time: string;
    arrival_time: string;
}

interface Props {
    buses?: BusObject[];
}

const inputClass =
    'h-10 rounded-lg border-slate-200 bg-white text-sm shadow-none focus-visible:ring-primary/20';

function formatDateTime(value: string) {
    return new Date(value).toLocaleString('en', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    });
}

function toDateTimeLocal(value: string) {
    return value.replace(' ', 'T').slice(0, 16);
}

export default function Bus({ buses = [] }: Props) {
    return (
        <>
            <Head title="Buses" />
            <AdminPage
                title="Fleet management"
                description="Keep your vehicles, capacity, and operating details up to date."
                action={
                    <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
                        <BusFront className="size-3.5" />
                        {buses.length}{' '}
                        {buses.length === 1 ? 'vehicle' : 'vehicles'}
                    </span>
                }
            >
                <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(310px,0.8fr)]">
                    <AdminPanel
                        title="Your buses"
                        description="Fleet details and assigned drivers."
                        bodyClassName="px-0 pb-0"
                    >
                        <TableShell>
                            <TableHead>
                                <th className="px-5 py-3.5 sm:px-6">Bus</th>
                                <th className="px-5 py-3.5 sm:px-6">Driver</th>
                                <th className="px-5 py-3.5 sm:px-6">Route</th>
                                <th className="px-5 py-3.5 sm:px-6">
                                    Capacity
                                </th>
                                <th className="px-5 py-3.5 sm:px-6">
                                    Next departure
                                </th>
                                <th className="px-5 py-3.5 sm:px-6">Actions</th>
                            </TableHead>
                            <tbody className="divide-y divide-slate-100">
                                {buses.length ? (
                                    buses.map((bus) => (
                                        <tr
                                            key={bus.bus_id}
                                            className="text-slate-600"
                                        >
                                            <TableCell>
                                                <span className="font-semibold text-slate-900">
                                                    Bus {bus.bus_number}
                                                </span>
                                                <span className="mt-0.5 block text-xs text-slate-400">
                                                    ID {bus.bus_id}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                {bus.driver_name}
                                            </TableCell>
                                            <TableCell>
                                                <span className="text-slate-800">
                                                    {bus.departure_location}
                                                </span>
                                                <span className="mx-1.5 text-slate-300">
                                                    →
                                                </span>
                                                <span>{bus.destination}</span>
                                            </TableCell>
                                            <TableCell>
                                                {bus.seating_capacity} seats
                                            </TableCell>
                                            <TableCell>
                                                {formatDateTime(
                                                    bus.departure_time,
                                                )}
                                            </TableCell>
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
                                                        <Input
                                                            className={
                                                                inputClass
                                                            }
                                                            name="bus_number"
                                                            type="number"
                                                            min="1"
                                                            defaultValue={
                                                                bus.bus_number
                                                            }
                                                            required
                                                        />
                                                        <Input
                                                            className={
                                                                inputClass
                                                            }
                                                            name="seating_capacity"
                                                            type="number"
                                                            min="1"
                                                            defaultValue={
                                                                bus.seating_capacity
                                                            }
                                                            required
                                                        />
                                                        <Input
                                                            className={
                                                                inputClass
                                                            }
                                                            name="driver_name"
                                                            defaultValue={
                                                                bus.driver_name
                                                            }
                                                            required
                                                        />
                                                        <Input
                                                            className={
                                                                inputClass
                                                            }
                                                            name="departure_location"
                                                            defaultValue={
                                                                bus.departure_location
                                                            }
                                                            required
                                                        />
                                                        <Input
                                                            className={
                                                                inputClass
                                                            }
                                                            name="destination"
                                                            defaultValue={
                                                                bus.destination
                                                            }
                                                            required
                                                        />
                                                        <Input
                                                            className={
                                                                inputClass
                                                            }
                                                            name="departure_time"
                                                            type="datetime-local"
                                                            defaultValue={toDateTimeLocal(
                                                                bus.departure_time,
                                                            )}
                                                            required
                                                        />
                                                        <Input
                                                            className={
                                                                inputClass
                                                            }
                                                            name="arrival_time"
                                                            type="datetime-local"
                                                            defaultValue={toDateTimeLocal(
                                                                bus.arrival_time,
                                                            )}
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
                                            colSpan={6}
                                            className="px-6 py-12 text-center text-sm text-slate-500"
                                        >
                                            No buses added yet. Use the form to
                                            add your first vehicle.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </TableShell>
                    </AdminPanel>

                    <AdminPanel
                        title="Add a bus"
                        description="Enter the vehicle and driver information."
                    >
                        <Form
                            {...store.form()}
                            resetOnSuccess
                            className="space-y-4"
                        >
                            {({ processing, errors }) => (
                                <>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1.5">
                                            <Label htmlFor="bus_number">
                                                Bus number
                                            </Label>
                                            <Input
                                                id="bus_number"
                                                className={inputClass}
                                                name="bus_number"
                                                type="number"
                                                min="1"
                                                required
                                            />
                                            <InputError
                                                message={errors.bus_number}
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label htmlFor="seating_capacity">
                                                Seats
                                            </Label>
                                            <Input
                                                id="seating_capacity"
                                                className={inputClass}
                                                name="seating_capacity"
                                                type="number"
                                                min="1"
                                                required
                                            />
                                            <InputError
                                                message={
                                                    errors.seating_capacity
                                                }
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="driver_name">
                                            Driver name
                                        </Label>
                                        <Input
                                            id="driver_name"
                                            className={inputClass}
                                            name="driver_name"
                                            placeholder="Full name"
                                            required
                                        />
                                        <InputError
                                            message={errors.driver_name}
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1.5">
                                            <Label htmlFor="departure_location">
                                                From
                                            </Label>
                                            <Input
                                                id="departure_location"
                                                className={inputClass}
                                                name="departure_location"
                                                placeholder="Departure city"
                                                required
                                            />
                                            <InputError
                                                message={
                                                    errors.departure_location
                                                }
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label htmlFor="destination">
                                                To
                                            </Label>
                                            <Input
                                                id="destination"
                                                className={inputClass}
                                                name="destination"
                                                placeholder="Destination"
                                                required
                                            />
                                            <InputError
                                                message={errors.destination}
                                            />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1.5">
                                            <Label htmlFor="departure_time">
                                                Departure
                                            </Label>
                                            <Input
                                                id="departure_time"
                                                className={inputClass}
                                                name="departure_time"
                                                type="datetime-local"
                                                required
                                            />
                                            <InputError
                                                message={errors.departure_time}
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label htmlFor="arrival_time">
                                                Arrival
                                            </Label>
                                            <Input
                                                id="arrival_time"
                                                className={inputClass}
                                                name="arrival_time"
                                                type="datetime-local"
                                                required
                                            />
                                            <InputError
                                                message={errors.arrival_time}
                                            />
                                        </div>
                                    </div>
                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        className="mt-2 h-10 w-full rounded-lg"
                                    >
                                        <Plus className="size-4" />
                                        {processing ? 'Saving bus…' : 'Add bus'}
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
