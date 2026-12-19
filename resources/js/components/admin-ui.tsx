import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { Link } from '@inertiajs/react';
import { cn } from '@/lib/utils';

type AdminPageProps = {
    title: string;
    description: string;
    action?: ReactNode;
    children: ReactNode;
};

export function AdminPage({
    title,
    description,
    action,
    children,
}: AdminPageProps) {
    const { errors } = usePage().props;
    const firstError = Object.values(errors).find(
        (error) => typeof error === 'string',
    );

    return (
        <main className="admin-page mx-auto min-h-[calc(100vh-4rem)] w-full max-w-[1600px] space-y-6 px-4 py-6 sm:px-7 sm:py-8">
            {firstError && (
                <p
                    role="alert"
                    className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
                >
                    {firstError}
                </p>
            )}
            <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="mb-1 text-xs font-semibold tracking-[0.16em] text-primary uppercase">
                        LaBus
                    </p>
                    <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                        {title}
                    </h1>
                    <p className="mt-1.5 max-w-2xl text-sm text-slate-500">
                        {description}
                    </p>
                </div>
                {action}
            </header>
            {children}
        </main>
    );
}

type AdminPanelProps = {
    title: string;
    description?: string;
    action?: ReactNode;
    children: ReactNode;
    className?: string;
    bodyClassName?: string;
};

export function AdminPanel({
    title,
    description,
    action,
    children,
    className,
    bodyClassName,
}: AdminPanelProps) {
    return (
        <section
            className={cn(
                'overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_8px_24px_-20px_rgba(15,45,38,0.35)]',
                className,
            )}
        >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
                <div>
                    <h2 className="text-sm font-semibold text-slate-900">
                        {title}
                    </h2>
                    {description && (
                        <p className="mt-1 text-xs text-slate-500">
                            {description}
                        </p>
                    )}
                </div>
                {action}
            </div>
            <div className={cn('p-5 sm:p-6', bodyClassName)}>{children}</div>
        </section>
    );
}

export function TableShell({ children }: { children: ReactNode }) {
    return (
        <div className="-mx-5 overflow-x-auto sm:-mx-6">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                {children}
            </table>
        </div>
    );
}

export function TableHead({ children }: { children: ReactNode }) {
    return (
        <thead className="bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            <tr>{children}</tr>
        </thead>
    );
}

export function TableCell({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return <td className={cn('px-5 py-3.5 sm:px-6', className)}>{children}</td>;
}

export function StatusPill({ status }: { status: string }) {
    const normalized = status.toLowerCase();
    const tone =
        normalized === 'confirmed' || normalized === 'active'
            ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/15'
            : normalized === 'cancelled' || normalized === 'canceled'
              ? 'bg-rose-50 text-rose-700 ring-rose-600/15'
              : 'bg-amber-50 text-amber-700 ring-amber-600/15';

    return (
        <span
            className={cn(
                'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium capitalize ring-1 ring-inset',
                tone,
            )}
        >
            {status}
        </span>
    );
}

type BreadcrumbItemProps = {
    href?: string;
    current?: boolean;
    children: ReactNode;
};

export function Breadcrumbs({ children }: { children: ReactNode }) {
    return <nav className="mb-6" aria-label="Breadcrumb">{children}</nav>;
}

export function Breadcrumb({ href, current, children }: BreadcrumbItemProps) {
    if (current) {
        return (
            <span className="flex items-center gap-2 text-xs text-slate-500">
                {children}
            </span>
        );
    }
    return (
        <Link
            href={href}
            className="flex items-center gap-2 text-xs text-slate-500 hover:text-primary transition"
        >
            {children}
        </Link>
    );
}
