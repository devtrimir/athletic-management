import { History } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import { ListPanel } from '../../portal/list-panel';
import type { PerformanceUpdate } from './types';
import { UpdateRow } from './update-row';

export function RecentUpdates({
    updates,
    className,
}: {
    updates: PerformanceUpdate[];
    className?: string;
}) {
    const { t } = useTranslation();

    return (
        <ListPanel
            title={t('Recent updates')}
            description={t(
                'Latest submitted performance notes from this portal.',
            )}
            count={updates.length}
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
        </ListPanel>
    );
}
