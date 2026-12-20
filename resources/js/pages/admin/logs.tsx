import { Head, router } from '@inertiajs/react';
import { ScrollText } from 'lucide-react';
import {
    AdminPage,
    AdminPanel,
    TableCell,
    TableControls,
    TableHead,
    TableShell,
    Pagination,
} from '@/components/admin-ui';
import { useState, useEffect, useRef } from 'react';

interface LogEntry {
    id: number;
    actor: string;
    action: string;
    entity: string;
    entity_id: string | null;
    changed_fields: string[];
    created_at: string;
}

interface Props {
    logs: {
        data: LogEntry[];
        current_page: number;
        last_page: number;
        total: number;
        from: number | null;
        to: number | null;
        links: { url: string | null; label: string; active: boolean }[];
    };
    filters?: { search: string; sort: string; direction: 'asc' | 'desc' };
}

const SORT_OPTIONS = [
    { value: 'created_at', label: 'When' },
    { value: 'action', label: 'Action' },
    { value: 'entity', label: 'Entity' },
];

export default function LogsPage({ logs, filters = { search: '', sort: 'created_at', direction: 'desc' } }: Props) {
    const [search, setSearch] = useState(filters.search);
    const [sort, setSort] = useState(filters.sort);
    const [direction, setDirection] = useState<'asc' | 'desc'>(filters.direction);

    const mounted = useRef(false);

    useEffect(() => {
        if (!mounted.current) { mounted.current = true; return; }
        const timer = setTimeout(() => {
            router.get('/admin/logs', { search, sort, direction }, { preserveScroll: true, preserveState: true, replace: true });
        }, 300);
        return () => clearTimeout(timer);
    }, [search]);

    function handleSort(newSort: string, newDirection: 'asc' | 'desc') {
        setSort(newSort);
        setDirection(newDirection);
        router.get('/admin/logs', { search, sort: newSort, direction: newDirection }, { preserveScroll: true, preserveState: true, replace: true });
    }

    return (
        <>
            <Head title="Audit logs" />
            <AdminPage
                title="Audit logs"
                description="Review account and reservation-management changes."
                action={
                    <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700">
                        <ScrollText className="size-3.5" />
                        Admin only
                    </span>
                }
            >
                <AdminPanel
                    title="Recent activity"
                    description="Sensitive values such as passwords are never recorded."
                    bodyClassName="px-0 pb-0"
                >
                    <TableControls
                        search={search}
                        onSearch={setSearch}
                        sortOptions={SORT_OPTIONS}
                        sort={sort}
                        direction={direction}
                        onSort={handleSort}
                    />

                    <TableShell>
                        <TableHead>
                            <th className="px-5 py-3.5 sm:px-6">When</th>
                            <th className="px-5 py-3.5 sm:px-6">User</th>
                            <th className="px-5 py-3.5 sm:px-6">Activity</th>
                            <th className="px-5 py-3.5 sm:px-6">Changed fields</th>
                        </TableHead>
                        <tbody className="divide-y divide-slate-100">
                            {logs.data.map((log) => (
                                <tr key={log.id} className="text-slate-600">
                                    <TableCell>
                                        {new Date(log.created_at).toLocaleString()}
                                    </TableCell>
                                    <TableCell>{log.actor}</TableCell>
                                    <TableCell>
                                        {log.action} {log.entity}
                                        {log.entity_id ? ` #${log.entity_id}` : ''}
                                    </TableCell>
                                    <TableCell>
                                        {log.changed_fields.length
                                            ? log.changed_fields.join(', ')
                                            : '—'}
                                    </TableCell>
                                </tr>
                            ))}
                            {!logs.data.length && (
                                <tr>
                                    <td
                                        colSpan={4}
                                        className="px-6 py-12 text-center text-sm text-slate-500"
                                    >
                                        No activity has been recorded yet.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </TableShell>

                    <Pagination
                        links={logs.links}
                        currentPage={logs.current_page}
                        lastPage={logs.last_page}
                        total={logs.total}
                        from={logs.from}
                        to={logs.to}
                    />
                </AdminPanel>
            </AdminPage>
        </>
    );
}
