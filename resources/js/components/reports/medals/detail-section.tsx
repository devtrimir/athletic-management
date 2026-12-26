import { Users } from 'lucide-react';
import type { ReactNode } from 'react';

/** Titled card of the medal dialog, with an optional button beside the title. */
export function DetailSection({
    title,
    action,
    children,
}: {
    title: string;
    action?: ReactNode;
    children: ReactNode;
}) {
    return (
        <div className="rounded-lg border bg-card">
            <div className="flex items-center justify-between border-b bg-muted/40 px-4 py-2">
                <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    {title}
                </span>
                {action}
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 p-4 text-sm">
                {children}
            </div>
        </div>
    );
}

/** Label above its value; hidden when empty. */
export function DetailField({
    label,
    value,
    full = false,
}: {
    label: string;
    value: string | null | undefined;
    /** Take the whole row instead of one of the two columns. */
    full?: boolean;
}) {
    if (!value) {
        return null;
    }

    return (
        <div className={`flex flex-col gap-0.5 ${full ? 'col-span-2' : ''}`}>
            <span className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                {label}
            </span>
            <span className="leading-snug font-medium break-words">
                {value}
            </span>
        </div>
    );
}

export function ViewAllButton({
    label,
    onClick,
}: {
    label: string;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-primary transition-colors hover:bg-primary/10"
        >
            <Users className="size-3" />
            {label}
        </button>
    );
}
