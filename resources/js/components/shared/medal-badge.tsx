import type { ReactNode } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import type { MedalType } from '@/lib/medals';
import { cn } from '@/lib/utils';

const MEDAL_CLASSES: Record<MedalType, string> = {
    GOLD: 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200',
    SILVER: 'border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200',
    BRONZE: 'border-orange-300 bg-orange-50 text-orange-800 dark:border-orange-800 dark:bg-orange-950/30 dark:text-orange-200',
    MERIT: 'border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/30 dark:text-blue-200',
};

const OTHER_MEDAL_CLASS = 'border-border bg-muted/40 text-muted-foreground';

function isMedalType(medal: string): medal is MedalType {
    return medal in MEDAL_CLASSES;
}

/** The medal in its colour, the same on every page. */
export function MedalBadge({
    medal,
    children,
}: {
    medal: string;
    /** Instead of the name of the medal, such as the name with a count. */
    children?: ReactNode;
}) {
    const { t } = useTranslation();

    return (
        <span
            className={cn(
                'inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap',
                isMedalType(medal) ? MEDAL_CLASSES[medal] : OTHER_MEDAL_CLASS,
            )}
        >
            {children ?? t(medal)}
        </span>
    );
}
