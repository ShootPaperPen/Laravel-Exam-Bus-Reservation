import { usePage } from '@inertiajs/react';
import { useEffect } from 'react';
import { toast } from 'sonner';
import type { FlashToast } from '@/types/ui';

export function useFlashToast(): void {
    const flash = usePage().props.flash as
        | { error?: string | null; success?: string | null; toast?: FlashToast | null }
        | undefined;

    useEffect(() => {
        if (!flash) {
            return;
        }

        // Plain Inertia flash strings (e.g. back()->with('error', ...)).
        if (flash.error) {
            toast.error(flash.error);
            return;
        }

        if (flash.success) {
            toast.success(flash.success);
            return;
        }

        // Structured flash toast object (flash.toast).
        if (flash.toast?.message) {
            toast[flash.toast.type](flash.toast.message);
        }
    }, [flash]);
}
