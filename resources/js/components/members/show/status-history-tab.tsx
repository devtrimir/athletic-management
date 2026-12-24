import { Deferred } from '@inertiajs/react';
import { useState } from 'react';
import { StatusChangeModal } from '@/components/members/status-change-modal';
import { TabSkeleton } from '@/components/shared/tab-skeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { statusLabel } from './helpers';
import type { Member, StatusEntry } from './types';

export function StatusHistoryTab({
    member,
    statusHistory = [],
}: {
    member: Member;
    statusHistory?: StatusEntry[];
}) {
    const { t } = useTranslation();
    const [statusOpen, setStatusOpen] = useState(false);

    return (
        <div className="space-y-4 rounded-xl border bg-card p-6">
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium">{t('Status history')}</h3>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setStatusOpen(true)}
                >
                    {t('Change status')}
                </Button>
                <StatusChangeModal
                    member={member}
                    open={statusOpen}
                    onOpenChange={setStatusOpen}
                />
            </div>
            <Deferred
                data="statusHistory"
                fallback={<TabSkeleton rowClassName="h-10 w-full" />}
            >
                <div className="divide-y">
                    {statusHistory.length === 0 ? (
                        <p className="py-4 text-sm text-muted-foreground">
                            {t('No status records.')}
                        </p>
                    ) : (
                        statusHistory.map((row) => (
                            <div
                                key={row.id}
                                className="flex items-center justify-between py-3 text-sm"
                            >
                                <div className="space-y-0.5">
                                    <Badge variant="outline">
                                        {statusLabel(row.status, t)}
                                    </Badge>
                                    {row.reason && (
                                        <p className="text-xs text-muted-foreground">
                                            {row.reason}
                                        </p>
                                    )}
                                </div>
                                <div className="text-right text-xs text-muted-foreground">
                                    <p>{formatDate(row.effective_on)}</p>
                                    {row.recorded_by_name && (
                                        <p>{row.recorded_by_name}</p>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </Deferred>
        </div>
    );
}
