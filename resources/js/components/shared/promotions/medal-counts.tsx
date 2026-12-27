import { useTranslation } from '@/hooks/use-translation';
import { medalEmoji } from '@/lib/medals';

export function wonMedals(
    medalCounts: Record<string, number> | undefined,
): [string, number][] {
    return Object.entries(medalCounts ?? {}).filter(([, count]) => count > 0);
}

/** The medals of an event, with their number when there is more than one. */
export function MedalCounts({
    medalCounts,
}: {
    medalCounts: Record<string, number> | undefined;
}) {
    const { t } = useTranslation();
    const medals = wonMedals(medalCounts);

    if (medals.length === 0) {
        return '—';
    }

    return (
        <span className="flex flex-wrap items-center gap-1.5">
            {medals.map(([type, count]) => (
                <span key={type} className="flex items-center gap-1">
                    <span>{medalEmoji(type)}</span>
                    <span>
                        {t(type)}
                        {count > 1 ? ` ×${count}` : ''}
                    </span>
                </span>
            ))}
        </span>
    );
}
