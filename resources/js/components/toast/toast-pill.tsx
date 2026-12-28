import { Check, Info, TriangleAlert, X } from 'lucide-react';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Button } from '@/components/ui/button';
import { removeToast } from '@/lib/toast';
import type { ToastItem } from '@/lib/toast';
import { cn } from '@/lib/utils';

const STAY_MS = 4000;
/** Time to read the message and to decide, such as on "Undo". */
const STAY_WITH_ACTION_MS = 8000;
/** As long as toast-close and toast-pop-out together, see app.css. */
const CLOSE_MS = 700;

const LOOKS = {
    success: { icon: Check, color: 'bg-emerald-600' },
    info: { icon: Info, color: 'bg-sky-600' },
    warning: { icon: TriangleAlert, color: 'bg-amber-600' },
    error: { icon: X, color: 'bg-red-600' },
};

function subscribeToVisibility(listener: () => void): () => void {
    document.addEventListener('visibilitychange', listener);

    return () => document.removeEventListener('visibilitychange', listener);
}

/** The user is looking at another browser tab and would miss the message. */
function useIsPageHidden(): boolean {
    return useSyncExternalStore(
        subscribeToVisibility,
        () => document.hidden,
        () => false,
    );
}

/**
 * A round icon pops up, moves to the left and opens into the message. After a
 * while it closes the same way backwards.
 */
export function ToastPill({ toast }: { toast: ToastItem }) {
    const [isHeld, setIsHeld] = useState(false);
    const [isClosing, setIsClosing] = useState(false);
    const isPageHidden = useIsPageHidden();
    const { key, type, message, action } = toast;
    const { icon: Icon, color } = LOOKS[type];
    const isWaiting = !isHeld && !isPageHidden && !isClosing;

    useEffect(() => {
        if (!isWaiting) {
            return;
        }

        const timer = window.setTimeout(
            () => setIsClosing(true),
            action ? STAY_WITH_ACTION_MS : STAY_MS,
        );

        return () => window.clearTimeout(timer);
    }, [isWaiting, action]);

    useEffect(() => {
        if (!isClosing) {
            return;
        }

        const timer = window.setTimeout(() => removeToast(key), CLOSE_MS);

        return () => window.clearTimeout(timer);
    }, [isClosing, key]);

    return (
        <div
            data-slot="toast"
            onPointerEnter={() => setIsHeld(true)}
            onPointerLeave={() => setIsHeld(false)}
            onFocus={() => setIsHeld(true)}
            onBlur={() => setIsHeld(false)}
            className={cn(
                // The corners are half of the closed height, so that it starts as a circle.
                'pointer-events-auto flex items-center rounded-[1.375rem] border bg-popover p-[5px] text-popover-foreground shadow-lg motion-reduce:animate-none',
                isClosing ? 'animate-toast-pop-out' : 'animate-toast-pop',
            )}
        >
            <span
                className={cn(
                    'grid size-8 shrink-0 place-items-center rounded-full text-white',
                    color,
                )}
            >
                <Icon aria-hidden className="size-4.5" strokeWidth={2.75} />
            </span>
            {/* A grid can animate to the size of its content, which a width cannot. */}
            <div
                className={cn(
                    'grid grid-cols-[1fr] grid-rows-[1fr] motion-reduce:animate-none',
                    isClosing ? 'animate-toast-close' : 'animate-toast-open',
                )}
            >
                {/* As high as the icon, so that only a longer message also grows in height. */}
                <div className="flex min-h-8 min-w-0 items-center overflow-hidden">
                    {/* Its own width, so that the lines do not break anew while it opens. */}
                    <div className="flex w-max max-w-[min(28rem,calc(100vw-6rem))] shrink-0 items-center gap-3 py-1 pr-3 pl-2.5 text-sm font-medium">
                        <p>{message}</p>
                        {action && (
                            <Button
                                type="button"
                                variant="link"
                                size="sm"
                                className="h-auto shrink-0 p-0"
                                onClick={() => {
                                    action.onClick();
                                    setIsClosing(true);
                                }}
                            >
                                {action.label}
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
