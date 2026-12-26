import { Badge } from '@/components/ui/badge';
import { joinNames } from '../join-names';

const SHOWN_NAMES = 2;

/** The first names and a "+N" badge for the others. Hovering shows them all. */
export function NameList({ items }: { items: { name: string }[] }) {
    const hiddenCount = items.length - SHOWN_NAMES;

    if (items.length === 0) {
        return '-';
    }

    return (
        <span
            className="flex min-w-0 items-center gap-1"
            title={joinNames(items)}
        >
            <span className="min-w-0 break-words">
                {joinNames(items.slice(0, SHOWN_NAMES))}
            </span>
            {hiddenCount > 0 && (
                <Badge
                    variant="outline"
                    className="shrink-0 px-1.5 py-0 text-[10px]"
                >
                    +{hiddenCount}
                </Badge>
            )}
        </span>
    );
}
