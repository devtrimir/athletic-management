import { History } from 'lucide-react';
import { LatestOnlyNote } from '@/components/shared/latest-only-note';
import { useTranslation } from '@/hooks/use-translation';
import { ListPanel } from '../../portal/list-panel';
import type { PerformanceUpdate } from './types';
import { UpdateRow } from './update-row';

export function RecentUpdates({
    updates,
    total,
    className,
}: {
    /** Newest first; only the latest ones. */
    updates: PerformanceUpdate[];
    total: number;
    className?: string;
}) {
    const { t } = useTranslation();

    return (
        <ListPanel
            title={t('Recent updates')}
            description={t(
                'Latest submitted performance notes from this portal.',
            )}
            count={total}
            emptyIcon={History}
            emptyTitle={t('No performance updates yet')}
            emptyDescription={t(
                'Submitted progress updates will appear here after you save them.',
            )}
            className={className}
        >
            <div className="divide-y">
                {updates.map((update) => (
                    <UpdateRow key={update.id} update={update} />
                ))}
            </div>
            <LatestOnlyNote
                shown={updates.length}
                total={total}
                hint={t('Older updates are on the page of each athlete.')}
            />
        </ListPanel>
    );
}
