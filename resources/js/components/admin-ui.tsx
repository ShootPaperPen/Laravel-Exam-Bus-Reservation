import { usePage, router } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { Link } from '@inertiajs/react';
import { cn } from '@/lib/utils';
import { Search, ArrowUp, ArrowDown } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { SelectNative } from '@/components/ui/select';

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
    title?: string;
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

type TableControlsProps = {
    search: string;
    onSearch: (v: string) => void;
    sortOptions: { value: string; label: string }[];
    sort: string;
    direction: 'asc' | 'desc';
    onSort: (sort: string, direction: 'asc' | 'desc') => void;
};

export function TableControls({ search, onSearch, sortOptions, sort, direction, onSort }: TableControlsProps) {
    return (
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 px-5 py-3 sm:px-6">
            <div className="relative min-w-48 flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
                <Input
                    value={search}
                    onChange={(e) => onSearch(e.target.value)}
                    placeholder="Search…"
                    className="h-9 rounded-lg border-slate-200 bg-white pl-8 text-sm shadow-none focus-visible:ring-primary/20"
                />
            </div>
            <div className="flex items-center gap-2">
                <SelectNative
                    value={sort}
                    onChange={(e) => onSort(e.target.value, direction)}
                    className="h-9 w-auto min-w-32 text-sm"
                >
                    {sortOptions.map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                </SelectNative>
                <button
                    type="button"
                    onClick={() => onSort(sort, direction === 'asc' ? 'desc' : 'asc')}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                    aria-label="Toggle sort direction"
                >
                    {direction === 'asc' ? <ArrowUp className="size-3.5" /> : <ArrowDown className="size-3.5" />}
                    {direction === 'asc' ? 'Asc' : 'Desc'}
                </button>
            </div>
        </div>
    );
}

type PaginationProps = {
    links: { url: string | null; label: string; active: boolean }[];
    currentPage: number;
    lastPage: number;
    total: number;
    from: number | null;
    to: number | null;
};

export function Pagination({ links, currentPage, lastPage, total, from, to }: PaginationProps) {
    if (lastPage <= 1 && !total) return null;

    function goToPage(url: string | null) {
        if (!url) return;
        const page = new URL(url).searchParams.get('page');
        if (!page) return;
        const current = new URL(window.location.href).searchParams;
        const params: Record<string, string> = {};
        current.forEach((v, k) => { params[k] = v; });
        params['page'] = page;
        router.get(window.location.pathname, params, { preserveScroll: true, preserveState: true, replace: true });
    }

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:px-6">
            <p className="text-xs text-slate-500">
                {from && to ? `Showing ${from}–${to} of ${total}` : `${total} total`}
            </p>
            {lastPage > 1 && (
                <nav className="flex flex-wrap gap-1" aria-label="Pagination">
                    {links.map((link, index) => (
                        <button
                            key={`${index}-${link.label}`}
                            type="button"
                            disabled={!link.url}
                            onClick={() => goToPage(link.url)}
                            className={cn(
                                'inline-flex h-8 min-w-8 items-center justify-center rounded-lg border px-2.5 text-xs font-medium transition',
                                link.active
                                    ? 'border-primary bg-primary text-white'
                                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
                                !link.url && 'cursor-default opacity-40',
                            )}
                        >
                            {link.label.replace('&laquo;', '‹').replace('&raquo;', '›')}
                        </button>
                    ))}
                </nav>
            )}
        </div>
    );
}
