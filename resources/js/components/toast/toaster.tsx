import { useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import { useFlashToast } from '@/hooks/use-flash-toast';
import { getToasts, subscribeToToasts } from '@/lib/toast';
import { ToastPill } from './toast-pill';

/** The middle of the save bar, or else of the page beside the sidebar. */
function pageCenter(): number {
    const area =
        document.querySelector('[data-slot="form-action-bar"]') ??
        document.querySelector('main');

    if (!area) {
        return window.innerWidth / 2;
    }

    const { left, width } = area.getBoundingClientRect();

    return left + width / 2;
}

/** Shows the toasts at the bottom center, always at the height just above a save bar. */
export function Toaster() {
    const toasts = useSyncExternalStore(
        subscribeToToasts,
        getToasts,
        getToasts,
    );
    const regionRef = useRef<HTMLDivElement>(null);

    useFlashToast();

    useLayoutEffect(() => {
        regionRef.current?.style.setProperty('left', `${pageCenter()}px`);
    }, [toasts]);

    return (
        // On a phone the buttons of a save bar can be below each other, so it is higher there.
        <div
            ref={regionRef}
            aria-live="polite"
            className="pointer-events-none fixed bottom-28 z-100 flex w-max -translate-x-1/2 flex-col items-center gap-2 sm:bottom-24 print:hidden"
        >
            {toasts.map((toast) => (
                <ToastPill key={toast.key} toast={toast} />
            ))}
        </div>
    );
}
