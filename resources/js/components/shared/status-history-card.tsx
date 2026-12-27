import { Deferred } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { TabSkeleton } from '@/components/shared/tab-skeleton';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';

export type StatusEntry = {
    id: number;
    status: string;
    effective_on: string;
    reason: string | null;
    recorded_by_name: string | null;
};

/** The status changes of a profile, one line each. */
export function StatusHistoryList({
    entries,
    renderStatus,
}: {
    entries: StatusEntry[];
    renderStatus: (status: string) => ReactNode;
}) {
    const { t } = useTranslation();

    return (
        <div className="divide-y">
            {entries.length === 0 ? (
                <p className="py-4 text-sm text-muted-foreground">
                    {t('No status records.')}
                </p>
            ) : (
                entries.map((entry) => (
                    <div
                        key={entry.id}
                        className="flex items-center justify-between gap-3 py-3 text-sm"
                    >
                        <div className="space-y-0.5">
                            {renderStatus(entry.status)}
                            {entry.reason ? (
                                <p className="text-xs text-muted-foreground">
                                    {entry.reason}
                                </p>
                            ) : null}
                        </div>
                        <div className="text-right text-xs text-muted-foreground">
                            <p>{formatDate(entry.effective_on)}</p>
                            {entry.recorded_by_name ? (
                                <p>{entry.recorded_by_name}</p>
                            ) : null}
                        </div>
                    </div>
                ))
            )}
        </div>
    );
}

/** Status changes of a member or coach. Reads the page's `statusHistory` prop. */
export function StatusHistoryCard({
    entries = [],
    renderStatus,
    onChangeStatus,
}: {
    entries?: StatusEntry[];
    renderStatus: (status: string) => ReactNode;
    onChangeStatus: () => void;
}) {
    const { t } = useTranslation();

    return (
        <div className="space-y-4 rounded-xl border bg-card p-6">
            <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-medium">{t('Status history')}</h3>
                <Button variant="outline" size="sm" onClick={onChangeStatus}>
                    {t('Change status')}
                </Button>
            </div>
            <Deferred
                data="statusHistory"
                fallback={<TabSkeleton rowClassName="h-10 w-full" />}
            >
                <StatusHistoryList
                    entries={entries}
                    renderStatus={renderStatus}
                />
            </Deferred>
        </div>
    );
}
