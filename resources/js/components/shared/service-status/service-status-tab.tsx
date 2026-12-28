import { useState } from 'react';
import type { ComponentProps } from 'react';
import { StatusHistoryCard } from '@/components/shared/status-history-card';
import type { StatusEntry } from '@/components/shared/status-history-card';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import { ServiceStatusDialog } from './service-status-dialog';

const STATUS_BADGES: Record<string, ComponentProps<typeof Badge>['variant']> = {
    ACTIVE: 'default',
    INACTIVE: 'outline',
    RETIRED: 'secondary',
    TRANSFERRED: 'secondary',
    RESIGNED: 'outline',
    DISMISSED: 'destructive',
    DECEASED: 'destructive',
    SUSPENDED: 'destructive',
};

/** Status changes of a coach or team in-charge, with the button that records a new one. */
export function ServiceStatusTab({
    currentStatus,
    saveUrl,
    statusHistory,
}: {
    currentStatus: string;
    saveUrl: string;
    statusHistory?: StatusEntry[];
}) {
    const { t } = useTranslation();
    const [statusOpen, setStatusOpen] = useState(false);

    return (
        <>
            <StatusHistoryCard
                entries={statusHistory}
                renderStatus={(status) => (
                    <Badge variant={STATUS_BADGES[status] ?? 'outline'}>
                        {t(status)}
                    </Badge>
                )}
                onChangeStatus={() => setStatusOpen(true)}
            />
            <ServiceStatusDialog
                currentStatus={currentStatus}
                saveUrl={saveUrl}
                open={statusOpen}
                onOpenChange={setStatusOpen}
            />
        </>
    );
}
