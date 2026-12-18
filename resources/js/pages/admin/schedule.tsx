import { Form, Head } from '@inertiajs/react';
import { CalendarDays, Plus } from 'lucide-react';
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
import { store } from '@/actions/App/Http/Controllers/Admin/ScheduleController';

interface ScheduleObject {
    schedule_id: number;
    bus_id: number;
    route_id: number;
    departure_date: string;
    departure_time: string;
    available_seats: number;
    fare: number | string;
}

interface BusObject {
    bus_id: number;
    bus_number: number;
}

interface RouteObject {
    route_id: number;
    route_name: string;
}

interface Props {
    schedules?: ScheduleObject[];
    buses?: BusObject[];
    routes?: RouteObject[];
}

const inputClass =
    'h-10 rounded-lg border-slate-200 bg-white text-sm shadow-none focus-visible:ring-primary/20';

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

export default function Schedule({
    schedules = [],
    buses = [],
    routes = [],
}: Props) {
    return (
        <>
            <Head title="Schedules" />
            <AdminPage
                title="Trip schedules"
                description="Plan departures and keep seat availability current."
                action={
                    <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
                        <CalendarDays className="size-3.5" />
                        {schedules.length} scheduled trips
                    </span>
                }
            >
                <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(310px,0.8fr)]">
                    <AdminPanel
                        title="Upcoming departures"
                        description="Departure times and seat availability."
                        bodyClassName="px-0 pb-0"
                    >
                        <TableShell>
                            <TableHead>
                                <th className="px-5 py-3.5 sm:px-6">
                                    Schedule
                                </th>
                                <th className="px-5 py-3.5 sm:px-6">Bus</th>
                                <th className="px-5 py-3.5 sm:px-6">Route</th>
                                <th className="px-5 py-3.5 sm:px-6">
                                    Departure
                                </th>
                                <th className="px-5 py-3.5 sm:px-6">Seats</th>
                                <th className="px-5 py-3.5 sm:px-6">Fare</th>
                                <th className="px-5 py-3.5 sm:px-6">Actions</th>
                            </TableHead>
                            <tbody className="divide-y divide-slate-100">
                                {schedules.length ? (
                                    schedules.map((schedule) => (
                                        <tr
                                            key={schedule.schedule_id}
                                            className="text-slate-600"
                                        >
                                            <TableCell>
                                                <span className="font-semibold text-slate-900">
                                                    #{schedule.schedule_id}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                Bus {schedule.bus_id}
                                            </TableCell>
                                            <TableCell>
                                                Route {schedule.route_id}
                                            </TableCell>
                                            <TableCell>
                                                <span className="font-medium text-slate-800">
                                                    {formatDate(
                                                        schedule.departure_date,
                                                    )}
                                                </span>
                                                <span className="mt-0.5 block text-xs text-slate-400">
                                                    {formatTime(
                                                        schedule.departure_time,
                                                    )}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <span className="font-semibold text-slate-800">
                                                    {schedule.available_seats}
                                                </span>
                                                <span className="ml-1 text-xs text-slate-400">
                                                    left
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                ₱
                                                {Number(schedule.fare).toFixed(
                                                    2,
                                                )}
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
                                                        <select
                                                            name="bus_id"
                                                            defaultValue={
                                                                schedule.bus_id
                                                            }
                                                            className={
                                                                inputClass
                                                            }
                                                            required
                                                        >
                                                            {buses.map(
                                                                (bus) => (
                                                                    <option
                                                                        key={
                                                                            bus.bus_id
                                                                        }
                                                                        value={
                                                                            bus.bus_id
                                                                        }
                                                                    >
                                                                        Bus{' '}
                                                                        {
                                                                            bus.bus_number
                                                                        }
                                                                    </option>
                                                                ),
                                                            )}
                                                        </select>
                                                        <select
                                                            name="route_id"
                                                            defaultValue={
                                                                schedule.route_id
                                                            }
                                                            className={
                                                                inputClass
                                                            }
                                                            required
                                                        >
                                                            {routes.map(
                                                                (route) => (
                                                                    <option
                                                                        key={
                                                                            route.route_id
                                                                        }
                                                                        value={
                                                                            route.route_id
                                                                        }
                                                                    >
                                                                        {
                                                                            route.route_name
                                                                        }
                                                                    </option>
                                                                ),
                                                            )}
                                                        </select>
                                                        <Input
                                                            className={
                                                                inputClass
                                                            }
                                                            name="departure_date"
                                                            type="date"
                                                            defaultValue={
                                                                schedule.departure_date
                                                            }
                                                            required
                                                        />
                                                        <Input
                                                            className={
                                                                inputClass
                                                            }
                                                            name="departure_time"
                                                            type="time"
                                                            defaultValue={schedule.departure_time.slice(
                                                                0,
                                                                5,
                                                            )}
                                                            required
                                                        />
                                                        <Input
                                                            className={
                                                                inputClass
                                                            }
                                                            name="available_seats"
                                                            type="number"
                                                            min="0"
                                                            defaultValue={
                                                                schedule.available_seats
                                                            }
                                                            required
                                                        />
                                                        <Input
                                                            className={
                                                                inputClass
                                                            }
                                                            name="fare"
                                                            type="number"
                                                            min="0"
                                                            step="0.01"
                                                            defaultValue={
                                                                schedule.fare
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
                                            colSpan={7}
                                            className="px-6 py-12 text-center text-sm text-slate-500"
                                        >
                                            No trips scheduled yet. Add buses
                                            and routes, then create a schedule.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </TableShell>
                    </AdminPanel>

                    <AdminPanel
                        title="Create a schedule"
                        description="Choose a bus, route, and departure time."
                    >
                        <Form
                            {...store.form()}
                            resetOnSuccess
                            className="space-y-4"
                        >
                            {({ processing, errors }) => (
                                <>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="bus_id">Bus</Label>
                                        <select
                                            id="bus_id"
                                            name="bus_id"
                                            required
                                            defaultValue=""
                                            className={inputClass}
                                        >
                                            <option value="" disabled>
                                                Select a bus
                                            </option>
                                            {buses.map((bus) => (
                                                <option
                                                    key={bus.bus_id}
                                                    value={bus.bus_id}
                                                >
                                                    Bus {bus.bus_number}
                                                </option>
                                            ))}
                                        </select>
                                        <InputError message={errors.bus_id} />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="route_id">Route</Label>
                                        <select
                                            id="route_id"
                                            name="route_id"
                                            required
                                            defaultValue=""
                                            className={inputClass}
                                        >
                                            <option value="" disabled>
                                                Select a route
                                            </option>
                                            {routes.map((route) => (
                                                <option
                                                    key={route.route_id}
                                                    value={route.route_id}
                                                >
                                                    {route.route_name}
                                                </option>
                                            ))}
                                        </select>
                                        <InputError message={errors.route_id} />
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1.5">
                                            <Label htmlFor="departure_date">
                                                Date
                                            </Label>
                                            <Input
                                                id="departure_date"
                                                className={inputClass}
                                                name="departure_date"
                                                type="date"
                                                required
                                            />
                                            <InputError
                                                message={errors.departure_date}
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label htmlFor="departure_time">
                                                Time
                                            </Label>
                                            <Input
                                                id="departure_time"
                                                className={inputClass}
                                                name="departure_time"
                                                type="time"
                                                required
                                            />
                                            <InputError
                                                message={errors.departure_time}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="available_seats">
                                            Available seats
                                        </Label>
                                        <Input
                                            id="available_seats"
                                            className={inputClass}
                                            name="available_seats"
                                            type="number"
                                            min="1"
                                            required
                                        />
                                        <InputError
                                            message={errors.available_seats}
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="fare">
                                            Fare per seat (PHP)
                                        </Label>
                                        <Input
                                            id="fare"
                                            className={inputClass}
                                            name="fare"
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            required
                                        />
                                        <InputError message={errors.fare} />
                                    </div>
                                    {(!buses.length || !routes.length) && (
                                        <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
                                            Add at least one bus and one route
                                            before creating a schedule.
                                        </p>
                                    )}
                                    <Button
                                        type="submit"
                                        disabled={
                                            processing ||
                                            !buses.length ||
                                            !routes.length
                                        }
                                        className="mt-2 h-10 w-full rounded-lg"
                                    >
                                        <Plus className="size-4" />
                                        {processing
                                            ? 'Saving schedule…'
                                            : 'Add schedule'}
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
