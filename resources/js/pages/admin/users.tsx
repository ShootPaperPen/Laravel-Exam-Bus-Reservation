import { Form, Head, router, usePage } from '@inertiajs/react';
import { UserPlus, Users, Trash2, RotateCcw } from 'lucide-react';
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
import { ConfirmActionDialog } from '@/components/confirm-action-dialog';
import { useState } from 'react';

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

interface Props {
    users: UserRecord[];
    roles: RoleOption[];
    trashedUsers?: TrashedUserRecord[];
}

const inputClass =
    'h-10 rounded-lg border-slate-200 bg-white text-sm shadow-none focus-visible:ring-primary/20';

function formatDeletedAt(value: string) {
    return new Date(value).toLocaleString('en', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    });
}

export default function UsersPage({ users, roles, trashedUsers = [] }: Props) {
    const { auth } = usePage().props;
    const currentUserId = auth?.user?.id;
    const isAdmin = auth?.user?.role === 'admin';

    const [activeTab, setActiveTab] = useState<'active' | 'trashed'>('active');
    const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; userId: number | null }>({ open: false, userId: null });
    const [restoreDialog, setRestoreDialog] = useState<{ open: boolean; userId: number | null }>({ open: false, userId: null });
    const [processingAction, setProcessingAction] = useState<{ type: 'delete' | 'restore'; id: number } | null>(null);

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
                        {users.length} accounts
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
                                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                                        activeTab === 'active'
                                            ? 'bg-primary text-white'
                                            : 'text-slate-600 hover:bg-slate-100'
                                    }`}
                                >
                                    Active ({users.length})
                                </button>
                                <button
                                    onClick={() => setActiveTab('trashed')}
                                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                                        activeTab === 'trashed'
                                            ? 'bg-primary text-white'
                                            : 'text-slate-600 hover:bg-slate-100'
                                    }`}
                                >
                                    Trashed ({trashedUsers.length})
                                </button>
                            </div>
                        )}

                        <TableShell>
                            <TableHead>
                                <th className="px-5 py-3.5 sm:px-6">User</th>
                                <th className="px-5 py-3.5 sm:px-6">Role</th>
                                <th className="px-5 py-3.5 sm:px-6">Actions</th>
                            </TableHead>
                            <tbody className="divide-y divide-slate-100">
                                {activeTab === 'active' ? (
                                    users.map((user) => (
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
                                                        <select className={inputClass} name="role" defaultValue={user.role} required>
                                                            {roles.map((role) => (
                                                                <option key={role.value} value={role.value}>{role.label}</option>
                                                            ))}
                                                        </select>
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
                                {!users.length && activeTab === 'active' && (
                                    <tr>
                                        <td colSpan={3} className="px-6 py-12 text-center text-sm text-slate-500">
                                            No user accounts have been created.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </TableShell>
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
                                        <select id="role" className={inputClass} name="role" defaultValue="employee" required>
                                            {roles.map((role) => (
                                                <option key={role.value} value={role.value}>{role.label}</option>
                                            ))}
                                        </select>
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