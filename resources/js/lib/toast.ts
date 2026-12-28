import type { FlashToast } from '@/types/ui';

type ToastType = FlashToast['type'];

export type ToastItem = {
    /** Different for each toast, also for two with the same id. */
    key: number;
    id?: string;
    type: ToastType;
    message: string;
    action?: { label: string; onClick: () => void };
};

type ToastOptions = Pick<ToastItem, 'id' | 'action'>;

/** More would cover the page. The oldest one makes room. */
const MAX_TOASTS = 3;

let toasts: ToastItem[] = [];
let lastKey = 0;
const listeners = new Set<() => void>();

function setToasts(next: ToastItem[]): void {
    toasts = next;
    listeners.forEach((listener) => listener());
}

function show(type: ToastType) {
    return (message: string, { id, action }: ToastOptions = {}): void => {
        const others = toasts.filter((toast) => !id || toast.id !== id);
        lastKey += 1;
        setToasts(
            [...others, { key: lastKey, id, type, message, action }].slice(
                -MAX_TOASTS,
            ),
        );
    };
}

/**
 * Short messages at the bottom of the page, shown by the Toaster. They work outside
 * of components too. A toast replaces an earlier one with the same id.
 */
export const toast: Record<ToastType, ReturnType<typeof show>> = {
    success: show('success'),
    info: show('info'),
    warning: show('warning'),
    error: show('error'),
};

export function removeToast(key: number): void {
    setToasts(toasts.filter((toast) => toast.key !== key));
}

export function getToasts(): ToastItem[] {
    return toasts;
}

export function subscribeToToasts(listener: () => void): () => void {
    listeners.add(listener);

    return () => listeners.delete(listener);
}
