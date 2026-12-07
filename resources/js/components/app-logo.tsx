import { BusFront } from 'lucide-react';

export default function AppLogo() {
    return (
        <div className="flex items-center gap-2.5">
            <div className="flex aspect-square size-9 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground shadow-sm">
                <BusFront className="size-5" strokeWidth={2.2} />
            </div>
            <div className="grid min-w-0 flex-1 text-left">
                <span className="truncate text-sm leading-tight font-bold tracking-tight">
                    Wayfare
                </span>
                <span className="mt-0.5 truncate text-[10px] tracking-[0.12em] text-sidebar-foreground/60 uppercase">
                    Bus operations
                </span>
            </div>
        </div>
    );
}
