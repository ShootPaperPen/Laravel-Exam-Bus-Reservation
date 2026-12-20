import { Form, Head, router, usePage } from '@inertiajs/react';
import { UserPlus, Users, Trash2, RotateCcw } from 'lucide-react';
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
import { ConfirmActionDialog } from '@/components/confirm-action-dialog';
import { useState, useEffect, useRef } from 'react';

interface UserRecord {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'employee' | 'customer';
    created_at: string;
}

interface TrashedUserRecord {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'employee' | 'customer';
    deleted_at: string;
}

interface RoleOption {
    value: UserRecord['role'];
    label: string;
}

interface PaginatedResult<User> {
    data: User[];
    current_page: number;
    last_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: { url: string | null; label: string; active: boolean }[];
}

interface Props {
    users?: PaginatedResult<UserRecord>;
    roles: RoleOption[];
    trashedUsers?: TrashedUserRecord[];
    filters?: { search: string; sort: string; direction: 'asc' | 'desc' };
}

const emptyPaginated: PaginatedResult<UserRecord> = {
    data: [], total: 0, current_page: 1, last_page: 1, from: null, to: null, links: [],
};

const inputClass =
    'h-10 rounded-lg border-slate-200 bg-white text-sm shadow-none focus-visible:ring-primary/20';

const SORT_OPTIONS = [
    { value: 'name', label: 'Name' },
    { value: 'email', label: 'Email' },
    { value: 'role', label: 'Role' },
    { value: 'created_at', label: 'Created' },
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

export default function UsersPage({ users = emptyPaginated, roles, trashedUsers = [], filters = { search: '', sort: 'name', direction: 'asc' } }: Props) {
    const { auth } = usePage().props;
    const currentUserId = auth?.user?.id;
    const isAdmin = auth?.user?.role === 'admin';

    const [activeTab, setActiveTab] = useState<'active' | 'trashed'>('active');
    const [search, setSearch] = useState(filters.search);
    const [sort, setSort] = useState(filters.sort);
    const [direction, setDirection] = useState<'asc' | 'desc'>(filters.direction);

    const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; userId: number | null }>({ open: false, userId: null });
    const [restoreDialog, setRestoreDialog] = useState<{ open: boolean; userId: number | null }>({ open: false, userId: null });
    const [processingAction, setProcessingAction] = useState<{ type: 'delete' | 'restore'; id: number } | null>(null);

    const mounted = useRef(false);

    useEffect(() => {
        if (!mounted.current) { mounted.current = true; return; }
        const timer = setTimeout(() => {
            router.get('/admin/users', { search, sort, direction }, { preserveScroll: true, preserveState: true, replace: true });
        }, 300);
        return () => clearTimeout(timer);
    }, [search]);

    function handleSort(newSort: string, newDirection: 'asc' | 'desc') {
        setSort(newSort);
        setDirection(newDirection);
        router.get('/admin/users', { search, sort: newSort, direction: newDirection }, { preserveScroll: true, preserveState: true, replace: true });
    }

    const handleDelete = () => {
        if (!deleteDialog.userId) return;
        setProcessingAction({ type: 'delete', id: deleteDialog.userId });
        router.delete(`/admin/users/${deleteDialog.userId}`, {
            preserveScroll: true,
            onFinish: () => setProcessingAction(null),
            onSuccess: () => setDeleteDialog({ open: false, userId: null }),
        });
    };

    const handleRestore = () => {
        if (!restoreDialog.userId) return;
        setProcessingAction({ type: 'restore', id: restoreDialog.userId });
        router.post(`/admin/users/${restoreDialog.userId}/restore`, {}, {
            preserveScroll: true,
            onFinish: () => setProcessingAction(null),
            onSuccess: () => setRestoreDialog({ open: false, userId: null }),
        });
    };

    const isDeleting = (id: number) => processingAction?.type === 'delete' && processingAction.id === id;
    const isRestoring = (id: number) => processingAction?.type === 'restore' && processingAction.id === id;

    return (
        <>
            <Head title="Users" />
            <AdminPage
                title="User management"
                description="Create accounts and assign administrator, employee, or customer access."
                action={
                    <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
                        <Users className="size-3.5" />
                        {users.total} accounts
                    </span>
                }
            >
                <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(310px,0.8fr)]">
                    <AdminPanel
                        title="All accounts"
                        description="Only administrators can view and edit accounts."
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
                                    Active ({users.total})
                                </button>
                                <button
                                    onClick={() => setActiveTab('trashed')}
                                    className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                                        activeTab === 'trashed' ? 'bg-primary text-white' : 'text-slate-600 hover:bg-slate-100'
                                    }`}
                                >
                                    Trashed ({trashedUsers.length})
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
                                <th className="px-5 py-3.5 sm:px-6">User</th>
                                <th className="px-5 py-3.5 sm:px-6">Role</th>
                                <th className="px-5 py-3.5 sm:px-6">Actions</th>
                            </TableHead>
                            <tbody className="divide-y divide-slate-100">
                                {activeTab === 'active' ? (
                                    users.data.length ? (
                                        users.data.map((user) => (
                                            <tr key={user.id} className="text-slate-600">
                                                <TableCell>
                                                    <span className="font-semibold text-slate-900">{user.name}</span>
                                                    <span className="mt-0.5 block text-xs text-slate-400">{user.email}</span>
                                                </TableCell>
                                                <TableCell className="capitalize">{user.role}</TableCell>
                                                <TableCell>
                                                    <details>
                                                        <summary className="cursor-pointer font-medium text-primary">Edit</summary>
                                                        <Form action={`/admin/users/${user.id}`} method="patch" className="mt-3 min-w-64 space-y-3">
                                                            <Input className={inputClass} name="name" defaultValue={user.name} required />
                                                            <Input className={inputClass} name="email" type="email" defaultValue={user.email} required />
                                                            <SelectNative className={inputClass} name="role" defaultValue={user.role} required>
                                                                {roles.map((role) => (
                                                                    <option key={role.value} value={role.value}>{role.label}</option>
                                                                ))}
                                                            </SelectNative>
                                                            <Input className={inputClass} name="password" type="password" autoComplete="new-password" placeholder="Leave blank to keep password" />
                                                            <Input className={inputClass} name="password_confirmation" type="password" autoComplete="new-password" placeholder="Confirm new password" />
                                                            <Button type="submit" size="sm">Save changes</Button>
                                                        </Form>
                                                    </details>
                                                    {user.id !== currentUserId && (
                                                        <Button
                                                            variant="destructive"
                                                            size="sm"
                                                            className="mt-2"
                                                            onClick={() => setDeleteDialog({ open: true, userId: user.id })}
                                                            disabled={isDeleting(user.id)}
                                                        >
                                                            <Trash2 className="mr-1.5 size-3.5" />
                                                            {isDeleting(user.id) ? 'Deleting…' : 'Delete'}
                                                        </Button>
                                                    )}
                                                </TableCell>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={3} className="px-6 py-12 text-center text-sm text-slate-500">
                                                No user accounts found.
                                            </td>
                                        </tr>
                                    )
                                ) : (
                                    trashedUsers.length ? (
                                        trashedUsers.map((user) => (
                                            <tr key={user.id} className="text-slate-600">
                                                <TableCell>
                                                    <span className="font-semibold text-slate-900">{user.name}</span>
                                                    <span className="mt-0.5 block text-xs text-slate-400">{user.email}</span>
                                                </TableCell>
                                                <TableCell className="capitalize">{user.role}</TableCell>
                                                <TableCell>
                                                    <span className="text-xs text-slate-400">Deleted: {formatDeletedAt(user.deleted_at)}</span>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="mt-2"
                                                        onClick={() => setRestoreDialog({ open: true, userId: user.id })}
                                                        disabled={isRestoring(user.id)}
                                                    >
                                                        <RotateCcw className="mr-1.5 size-3.5" />
                                                        {isRestoring(user.id) ? 'Restoring…' : 'Restore'}
                                                    </Button>
                                                </TableCell>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={3} className="px-6 py-12 text-center text-sm text-slate-500">
                                                No trashed users.
                                            </td>
                                        </tr>
                                    )
                                )}
                            </tbody>
                        </TableShell>

                        {activeTab === 'active' && (
                            <Pagination
                                links={users.links}
                                currentPage={users.current_page}
                                lastPage={users.last_page}
                                total={users.total}
                                from={users.from}
                                to={users.to}
                            />
                        )}
                    </AdminPanel>

                    <AdminPanel title="Create an account" description="New public signups are always assigned the Customer role.">
                        <Form action="/admin/users" method="post" className="space-y-4">
                            {({ processing, errors }) => (
                                <>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="name">Name</Label>
                                        <Input id="name" className={inputClass} name="name" required />
                                        <InputError message={errors.name} />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="email">Email</Label>
                                        <Input id="email" className={inputClass} name="email" type="email" required />
                                        <InputError message={errors.email} />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="role">Role</Label>
                                        <SelectNative id="role" className={inputClass} name="role" defaultValue="employee" required>
                                            {roles.map((role) => (
                                                <option key={role.value} value={role.value}>{role.label}</option>
                                            ))}
                                        </SelectNative>
                                        <InputError message={errors.role} />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="password">Temporary password</Label>
                                        <Input id="password" className={inputClass} name="password" type="password" autoComplete="new-password" required />
                                        <InputError message={errors.password} />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="password_confirmation">Confirm password</Label>
                                        <Input id="password_confirmation" className={inputClass} name="password_confirmation" type="password" autoComplete="new-password" required />
                                    </div>
                                    <Button type="submit" disabled={processing} className="w-full">
                                        <UserPlus className="size-4" /> Create user
                                    </Button>
                                </>
                            )}
                        </Form>
                    </AdminPanel>
                </div>
            </AdminPage>

            <ConfirmActionDialog
                open={deleteDialog.open}
                onOpenChange={(open) => setDeleteDialog({ open, userId: deleteDialog.userId })}
                title="Delete user"
                description="This will move the user to trash. You cannot delete your own account or the last administrator."
                confirmLabel="Move to trash"
                processing={isDeleting(deleteDialog.userId ?? 0)}
                onConfirm={handleDelete}
            />
            <ConfirmActionDialog
                open={restoreDialog.open}
                onOpenChange={(open) => setRestoreDialog({ open, userId: restoreDialog.userId })}
                title="Restore user"
                description="This will restore the user. The email must not be in use by another active user."
                confirmLabel="Restore"
                confirmVariant="default"
                processing={isRestoring(restoreDialog.userId ?? 0)}
                onConfirm={handleRestore}
            />
        </>
    );
}
