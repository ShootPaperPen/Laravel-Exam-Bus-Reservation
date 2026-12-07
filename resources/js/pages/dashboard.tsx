import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    BusFront,
    CalendarDays,
    Clock3,
    Plus,
    Route as RouteIcon,
    TicketCheck,
} from 'lucide-react';
import { useState } from 'react';
import PendingInvitationsModal from '@/components/pending-invitations-modal';
import {
    AdminPanel,
    AdminPage,
    StatusPill,
    TableCell,
    TableHead,
    TableShell,
} from '@/components/admin-ui';
import { Button } from '@/components/ui/button';
import { dashboard } from '@/routes';
import type { DashboardInvitation } from '@/types';

type ReservationSummary = {
    reservation_id: number;
    passenger_name: string;
    schedule_id: number;
    reservation_date: string;
    status: string;
};

type Props = {
    pendingInvitations?: DashboardInvitation[];
    stats: {
        reservations: number;
        buses: number;
        routes: number;
        upcomingTrips: number;
    };
    latestReservations: ReservationSummary[];
};

const metrics = [
    {
        key: 'reservations',
        label: 'Total reservations',
        icon: TicketCheck,
        note: 'Across all schedules',
        color: 'bg-emerald-50 text-emerald-700',
    },
    {
        key: 'upcomingTrips',
        label: 'Upcoming trips',
        icon: CalendarDays,
        note: 'Scheduled departures',
        color: 'bg-sky-50 text-sky-700',
    },
    {
        key: 'buses',
        label: 'Active buses',
        icon: BusFront,
        note: 'In your fleet',
        color: 'bg-amber-50 text-amber-700',
    },
    {
        key: 'routes',
        label: 'Routes',
        icon: RouteIcon,
        note: 'Available journeys',
        color: 'bg-violet-50 text-violet-700',
    },
] as const;

export default function Dashboard({
    pendingInvitations = [],
    stats,
    latestReservations,
}: Props) {
    const [showInvitations, setShowInvitations] = useState(
        pendingInvitations.length > 0,
    );
    const { auth } = usePage().props;
    const greetingName = auth.user.name.split(' ')[0];

    return (
        <>
            <Head title="Overview" />
            <PendingInvitationsModal
                invitations={pendingInvitations}
                open={pendingInvitations.length > 0 && showInvitations}
                onOpenChange={setShowInvitations}
            />
            <AdminPage
                title={`Good day, ${greetingName}`}
                description="Here is what's happening across your bus operations today."
                action={
                    <Button asChild className="h-10 rounded-lg px-4 shadow-sm">
                        <Link href="/admin/manage-reservations">
                            <Plus className="size-4" />
                            New reservation
                        </Link>
                    </Button>
                }
            >
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {metrics.map((metric) => {
                        const Icon = metric.icon;
                        return (
                            <article
                                key={metric.key}
                                className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_8px_24px_-20px_rgba(15,45,38,0.35)]"
                            >
                                <div className="flex items-start justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-slate-500">
                                            {metric.label}
                                        </p>
                                        <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
                                            {stats[metric.key]}
                                        </p>
                                    </div>
                                    <span
                                        className={`flex size-10 items-center justify-center rounded-xl ${metric.color}`}
                                    >
                                        <Icon className="size-5" />
                                    </span>
                                </div>
                                <p className="mt-3 text-xs text-slate-400">
                                    {metric.note}
                                </p>
                            </article>
                        );
                    })}
                </div>

                <div className="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.8fr)]">
                    <AdminPanel
                        title="Recent reservations"
                        description="Latest passenger bookings added to the system."
                        action={
                            <Link
                                href="/admin/manage-reservations"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                            >
                                View all <ArrowRight className="size-3.5" />
                            </Link>
                        }
                        bodyClassName="px-0 pb-0"
                    >
                        <TableShell>
                            <TableHead>
                                <th className="px-5 py-3.5 sm:px-6">
                                    Passenger
                                </th>
                                <th className="px-5 py-3.5 sm:px-6">
                                    Schedule
                                </th>
                                <th className="px-5 py-3.5 sm:px-6">Date</th>
                                <th className="px-5 py-3.5 sm:px-6">Status</th>
                            </TableHead>
                            <tbody className="divide-y divide-slate-100">
                                {latestReservations.length ? (
                                    latestReservations.map((reservation) => (
                                        <tr
                                            key={reservation.reservation_id}
                                            className="text-slate-600"
                                        >
                                            <TableCell>
                                                <span className="font-medium text-slate-900">
                                                    {reservation.passenger_name}
                                                </span>
                                                <span className="mt-0.5 block text-xs text-slate-400">
                                                    #
                                                    {reservation.reservation_id}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                Schedule{' '}
                                                {reservation.schedule_id}
                                            </TableCell>
                                            <TableCell>
                                                {new Date(
                                                    reservation.reservation_date,
                                                ).toLocaleDateString('en', {
                                                    month: 'short',
                                                    day: 'numeric',
                                                    year: 'numeric',
                                                })}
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
                                            No reservations yet. Create one to
                                            see it here.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </TableShell>
                    </AdminPanel>

                    <AdminPanel
                        title="Quick actions"
                        description="Jump straight into your day-to-day tasks."
                    >
                        <div className="space-y-3">
                            {[
                                {
                                    label: 'Manage schedules',
                                    detail: 'Create or update departures',
                                    href: '/admin/manage-schedules',
                                    icon: Clock3,
                                },
                                {
                                    label: 'Add a bus',
                                    detail: 'Update your fleet',
                                    href: '/admin/manage-buses',
                                    icon: BusFront,
                                },
                                {
                                    label: 'Explore booking flow',
                                    detail: 'Preview the passenger experience',
                                    href: '/booking',
                                    icon: TicketCheck,
                                },
                            ].map((item) => {
                                const Icon = item.icon;
                                return (
                                    <Link
                                        key={item.label}
                                        href={item.href}
                                        className="group flex items-center gap-3 rounded-xl border border-slate-100 p-3.5 transition hover:border-emerald-200 hover:bg-emerald-50/50"
                                    >
                                        <span className="flex size-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                                            <Icon className="size-4" />
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <span className="block text-sm font-semibold text-slate-800">
                                                {item.label}
                                            </span>
                                            <span className="mt-0.5 block text-xs text-slate-500">
                                                {item.detail}
                                            </span>
                                        </span>
                                        <ArrowRight className="size-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-primary" />
                                    </Link>
                                );
                            })}
                        </div>
                    </AdminPanel>
                </div>
            </AdminPage>
        </>
    );
}

Dashboard.layout = (props: { currentTeam?: { slug: string } | null }) => ({
    breadcrumbs: [
        {
            title: 'Overview',
            href: props.currentTeam ? dashboard(props.currentTeam.slug) : '/',
        },
    ],
});
