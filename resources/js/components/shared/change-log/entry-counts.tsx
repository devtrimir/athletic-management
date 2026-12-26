import { useTranslation } from '@/hooks/use-translation';
import type { AuditEntry } from './types';

function countByAction(entries: AuditEntry[]): Record<string, number> {
    const counts: Record<string, number> = {};

    for (const { action } of entries) {
        counts[action] = (counts[action] ?? 0) + 1;
    }

    return counts;
}

/** Number of entries shown, in total and per action. */
export function EntryCounts({ entries }: { entries: AuditEntry[] }) {
    const { t } = useTranslation();

    return (
        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
            <span className="rounded-md border bg-background px-2 py-1">
                {entries.length} {t('records')}
            </span>
            {Object.entries(countByAction(entries)).map(([action, count]) => (
                <span
                    key={action}
                    className="rounded-md border bg-background px-2 py-1"
                >
                    {t(action)}: {count}
                </span>
            ))}
        </div>
    );
}
