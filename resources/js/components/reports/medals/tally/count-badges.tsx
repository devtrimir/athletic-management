import { cn } from '@/lib/utils';

const badgeClass =
    'inline-flex min-w-8 justify-center rounded-md px-2 py-1 font-mono text-sm tabular-nums';

export function CountBadge({
    value,
    strong = false,
}: {
    value: number;
    strong?: boolean;
}) {
    return (
        <span
            className={cn(
                badgeClass,
                value > 0
                    ? 'bg-muted font-semibold text-foreground'
                    : 'text-muted-foreground',
                strong && 'bg-foreground font-bold text-background',
            )}
        >
            {value}
        </span>
    );
}

export function DisplayOnlyBadge({ value }: { value: number }) {
    return (
        <span
            className={cn(
                badgeClass,
                'border',
                value > 0
                    ? 'border-amber-200 bg-amber-50 text-amber-800'
                    : 'border-transparent text-muted-foreground',
            )}
        >
            {value}
        </span>
    );
}
