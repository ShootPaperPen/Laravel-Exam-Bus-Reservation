import { Form, Head } from '@inertiajs/react';
import { UserPlus, Users } from 'lucide-react';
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

interface UserRecord {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'employee' | 'customer';
    created_at: string;
}

interface RoleOption {
    value: UserRecord['role'];
    label: string;
}

interface Props {
    users: UserRecord[];
    roles: RoleOption[];
}

const inputClass =
    'h-10 rounded-lg border-slate-200 bg-white text-sm shadow-none focus-visible:ring-primary/20';

export default function UsersPage({ users, roles }: Props) {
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
                        <TableShell>
                            <TableHead>
                                <th className="px-5 py-3.5 sm:px-6">User</th>
                                <th className="px-5 py-3.5 sm:px-6">Role</th>
                                <th className="px-5 py-3.5 sm:px-6">Actions</th>
                            </TableHead>
                            <tbody className="divide-y divide-slate-100">
                                {users.map((user) => (
                                    <tr
                                        key={user.id}
                                        className="text-slate-600"
                                    >
                                        <TableCell>
                                            <span className="font-semibold text-slate-900">
                                                {user.name}
                                            </span>
                                            <span className="mt-0.5 block text-xs text-slate-400">
                                                {user.email}
                                            </span>
                                        </TableCell>
                                        <TableCell className="capitalize">
                                            {user.role}
                                        </TableCell>
                                        <TableCell>
                                            <details>
                                                <summary className="cursor-pointer font-medium text-primary">
                                                    Edit
                                                </summary>
                                                <Form
                                                    action={`/admin/users/${user.id}`}
                                                    method="patch"
                                                    className="mt-3 min-w-64 space-y-3"
                                                >
                                                    <Input
                                                        className={inputClass}
                                                        name="name"
                                                        defaultValue={user.name}
                                                        required
                                                    />
                                                    <Input
                                                        className={inputClass}
                                                        name="email"
                                                        type="email"
                                                        defaultValue={
                                                            user.email
                                                        }
                                                        required
                                                    />
                                                    <select
                                                        className={inputClass}
                                                        name="role"
                                                        defaultValue={user.role}
                                                        required
                                                    >
                                                        {roles.map((role) => (
                                                            <option
                                                                key={role.value}
                                                                value={
                                                                    role.value
                                                                }
                                                            >
                                                                {role.label}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    <Input
                                                        className={inputClass}
                                                        name="password"
                                                        type="password"
                                                        autoComplete="new-password"
                                                        placeholder="Leave blank to keep password"
                                                    />
                                                    <Input
                                                        className={inputClass}
                                                        name="password_confirmation"
                                                        type="password"
                                                        autoComplete="new-password"
                                                        placeholder="Confirm new password"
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
                                ))}
                                {!users.length && (
                                    <tr>
                                        <td
                                            colSpan={3}
                                            className="px-6 py-12 text-center text-sm text-slate-500"
                                        >
                                            No user accounts have been created.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </TableShell>
                    </AdminPanel>

                    <AdminPanel
                        title="Create an account"
                        description="New public signups are always assigned the Customer role."
                    >
                        <Form
                            action="/admin/users"
                            method="post"
                            className="space-y-4"
                        >
                            {({ processing, errors }) => (
                                <>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="name">Name</Label>
                                        <Input
                                            id="name"
                                            className={inputClass}
                                            name="name"
                                            required
                                        />
                                        <InputError message={errors.name} />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="email">Email</Label>
                                        <Input
                                            id="email"
                                            className={inputClass}
                                            name="email"
                                            type="email"
                                            required
                                        />
                                        <InputError message={errors.email} />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="role">Role</Label>
                                        <select
                                            id="role"
                                            className={inputClass}
                                            name="role"
                                            defaultValue="employee"
                                            required
                                        >
                                            {roles.map((role) => (
                                                <option
                                                    key={role.value}
                                                    value={role.value}
                                                >
                                                    {role.label}
                                                </option>
                                            ))}
                                        </select>
                                        <InputError message={errors.role} />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="password">
                                            Temporary password
                                        </Label>
                                        <Input
                                            id="password"
                                            className={inputClass}
                                            name="password"
                                            type="password"
                                            autoComplete="new-password"
                                            required
                                        />
                                        <InputError message={errors.password} />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="password_confirmation">
                                            Confirm password
                                        </Label>
                                        <Input
                                            id="password_confirmation"
                                            className={inputClass}
                                            name="password_confirmation"
                                            type="password"
                                            autoComplete="new-password"
                                            required
                                        />
                                    </div>
                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        className="w-full"
                                    >
                                        <UserPlus className="size-4" />
                                        Create user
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
