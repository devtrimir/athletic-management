import { useTranslation } from '@/hooks/use-translation';

/** Below a list that shows only its latest records; nothing when all are shown. */
export function LatestOnlyNote({
    shown,
    total,
    hint,
}: {
    shown: number;
    total: number;
    /** Where to find the others. */
    hint: string;
}) {
    const { t } = useTranslation();

    if (shown >= total) {
        return null;
    }

    return (
        <p className="border-t px-4 py-3 text-xs text-muted-foreground sm:px-5">
            {t('Showing :shown of :total')
                .replace(':shown', String(shown))
                .replace(':total', String(total))}
            {' · '}
            {hint}
        </p>
    );
}
