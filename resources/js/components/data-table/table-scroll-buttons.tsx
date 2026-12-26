import {
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import type { ScrollTarget, TableEdge } from './use-table-scroll';

/** Buttons to scroll a wide table sideways, shown while the pointer is over it. */
export function TableScrollButtons({
    edge: { atStart, atEnd },
    onScroll,
}: {
    edge: TableEdge;
    onScroll: (target: ScrollTarget) => void;
}) {
    const { t } = useTranslation();
    const controls = [
        {
            target: 'start',
            label: 'Scroll to start',
            icon: ChevronsLeft,
            off: atStart,
        },
        {
            target: 'left',
            label: 'Scroll left',
            icon: ChevronLeft,
            off: atStart,
        },
        {
            target: 'right',
            label: 'Scroll right',
            icon: ChevronRight,
            off: atEnd,
        },
        {
            target: 'end',
            label: 'Scroll to end',
            icon: ChevronsRight,
            off: atEnd,
        },
    ] as const;

    return (
        <div className="pointer-events-none absolute bottom-3 left-1/2 z-30 flex -translate-x-1/2 gap-0.5 rounded-lg border bg-background/95 p-0.5 opacity-0 shadow-md backdrop-blur transition-opacity group-focus-within/table:pointer-events-auto group-focus-within/table:opacity-100 group-hover/table:pointer-events-auto group-hover/table:opacity-100">
            {controls.map(({ target, label, icon: Icon, off }) => (
                <Button
                    key={target}
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-7"
                    title={t(label)}
                    aria-label={t(label)}
                    disabled={off}
                    onClick={() => onScroll(target)}
                >
                    <Icon className="size-4" />
                </Button>
            ))}
        </div>
    );
}
