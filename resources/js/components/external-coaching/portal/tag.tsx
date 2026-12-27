import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Short fact about an athlete or a training, such as the PNO or the sport. */
export function Tag({
    className,
    children,
}: {
    className?: string;
    children: ReactNode;
}) {
    return (
        <span className={cn('rounded-md border px-2 py-1', className)}>
            {children}
        </span>
    );
}
