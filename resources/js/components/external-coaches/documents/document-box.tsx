import type { ReactNode } from 'react';

/** One box in the grid of documents, saved or not uploaded yet. */
export function DocumentBox({
    picture,
    children,
}: {
    picture: ReactNode;
    children: ReactNode;
}) {
    return (
        <li className="relative flex min-w-0 flex-col overflow-hidden rounded-lg border bg-card text-sm">
            {picture}
            <div className="flex min-w-0 flex-1 flex-col gap-2 border-t p-3">
                {children}
            </div>
        </li>
    );
}
