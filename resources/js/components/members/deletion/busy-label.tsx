import { Loader2 } from 'lucide-react';
import type { ReactNode } from 'react';

/** Button content that turns into a spinner with its own text while busy. */
export function BusyLabel({
    busy,
    busyText,
    children,
}: {
    busy: boolean;
    busyText: string;
    children: ReactNode;
}) {
    if (!busy) {
        return children;
    }

    return (
        <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            {busyText}
        </>
    );
}
