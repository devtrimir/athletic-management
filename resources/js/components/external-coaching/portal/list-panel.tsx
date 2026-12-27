import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { EmptyNote, Panel } from './panel';

/** Panel with the number of records and the records, or a note when there are none. */
export function ListPanel({
    title,
    description,
    count,
    emptyIcon,
    emptyTitle,
    emptyDescription,
    className,
    children,
}: {
    title: string;
    description: string;
    count: number;
    emptyIcon: LucideIcon;
    emptyTitle: string;
    emptyDescription?: string;
    className?: string;
    children: ReactNode;
}) {
    return (
        <Panel
            title={title}
            description={description}
            aside={<Badge variant="secondary">{count}</Badge>}
            className={className}
        >
            {count > 0 ? (
                children
            ) : (
                <EmptyNote
                    icon={emptyIcon}
                    title={emptyTitle}
                    description={emptyDescription}
                />
            )}
        </Panel>
    );
}
