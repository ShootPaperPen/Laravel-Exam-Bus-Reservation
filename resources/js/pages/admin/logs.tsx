import { Head, Link } from '@inertiajs/react';
import { ScrollText } from 'lucide-react';
import {
    AdminPage,
    AdminPanel,
    TableCell,
    TableHead,
    TableShell,
} from '@/components/admin-ui';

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
        links: { url: string | null; label: string; active: boolean }[];
    };
}

export default function LogsPage({ logs }: Props) {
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
                    <TableShell>
                        <TableHead>
                            <th className="px-5 py-3.5 sm:px-6">When</th>
                            <th className="px-5 py-3.5 sm:px-6">User</th>
                            <th className="px-5 py-3.5 sm:px-6">Activity</th>
                            <th className="px-5 py-3.5 sm:px-6">
                                Changed fields
                            </th>
                        </TableHead>
                        <tbody className="divide-y divide-slate-100">
                            {logs.data.map((log) => (
                                <tr key={log.id} className="text-slate-600">
                                    <TableCell>
                                        {new Date(
                                            log.created_at,
                                        ).toLocaleString()}
                                    </TableCell>
                                    <TableCell>{log.actor}</TableCell>
                                    <TableCell>
                                        {log.action} {log.entity}
                                        {log.entity_id
                                            ? ` #${log.entity_id}`
                                            : ''}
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
                    <p className="mt-4 text-xs text-slate-500">
                        Page {logs.current_page} of {logs.last_page}
                    </p>
                    <nav
                        className="mt-3 flex flex-wrap gap-1"
                        aria-label="Log pages"
                    >
                        {logs.links.map((link, index) => (
                            <Link
                                key={`${index}-${link.label}`}
                                href={link.url ?? '#'}
                                preserveScroll
                                className={`rounded border px-2 py-1 text-xs ${link.active ? 'bg-primary text-white' : 'text-slate-600'} ${link.url ? '' : 'pointer-events-none opacity-50'}`}
                            >
                                {link.label
                                    .replace('&laquo;', '')
                                    .replace('&raquo;', '')}
                            </Link>
                        ))}
                    </nav>
                </AdminPanel>
            </AdminPage>
        </>
    );
}
