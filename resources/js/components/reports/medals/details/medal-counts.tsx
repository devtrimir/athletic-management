import { useTranslation } from '@/hooks/use-translation';
import { MEDAL_TYPES, medalEmoji } from '@/lib/medals';
import type { MedalType } from '@/lib/medals';
import { cn } from '@/lib/utils';

const COUNT_CLASSES: Record<MedalType, string> = {
    GOLD: 'text-yellow-600 dark:text-yellow-400',
    SILVER: 'text-slate-500 dark:text-slate-300',
    BRONZE: 'text-orange-600 dark:text-orange-400',
    MERIT: 'text-blue-500 dark:text-blue-400',
};

/** Medals of each type in the whole list, not only on this page. */
export function MedalCounts({
    counts,
    total,
}: {
    counts: Record<MedalType, number>;
    total: number;
}) {
    const { t } = useTranslation();
    const wonTypes = MEDAL_TYPES.filter((type) => counts[type] > 0);

    return (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
            {wonTypes.map((type) => (
                <span
                    key={type}
                    className={cn(
                        'inline-flex items-center gap-1 font-semibold',
                        COUNT_CLASSES[type],
                    )}
                >
                    <span>{medalEmoji(type)}</span>
                    <span>{counts[type]}</span>
                </span>
            ))}
            <span className="text-muted-foreground">
                {t('Total')}:{' '}
                <strong className="text-foreground">{total}</strong>
            </span>
        </div>
    );
}
