import type { ReactNode } from 'react';

/** Frame around one proof of attendance: the location or the photo. */
export function ProofBox({ children }: { children: ReactNode }) {
    return (
        <div className="grid max-w-full min-w-0 content-start gap-3 rounded-lg border bg-muted/20 p-3 sm:p-4">
            {children}
        </div>
    );
}
