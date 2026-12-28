import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** One card in the grid of documents, saved or not uploaded yet. */
export function DocumentBox({
    picture,
    cornerButton,
    footer,
    isNew = false,
    children,
}: {
    picture: ReactNode;
    /** Removes the document. */
    cornerButton: ReactNode;
    footer: ReactNode;
    /** Marks a file that still has to be uploaded. */
    isNew?: boolean;
    children: ReactNode;
}) {
    return (
        <li
            className={cn(
                'relative flex min-w-0 flex-col rounded-xl border bg-card shadow-xs transition-[border-color,box-shadow] hover:shadow-md',
                isNew
                    ? 'border-primary/40 bg-primary/5'
                    : 'hover:border-muted-foreground/30',
            )}
        >
            <div className="flex flex-1 items-start gap-3 p-4">
                {picture}
                <div className="min-w-0 flex-1 space-y-1 pr-7">{children}</div>
            </div>
            <div
                className={cn('border-t p-2', isNew && 'border-primary/20 p-3')}
            >
                {footer}
            </div>
            <div className="absolute top-2.5 right-2.5">{cornerButton}</div>
        </li>
    );
}
