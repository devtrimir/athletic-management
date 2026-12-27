import { useState } from 'react';
import type { ComponentProps } from 'react';
import { StatusHistoryCard } from '@/components/shared/status-history-card';
import type { StatusEntry } from '@/components/shared/status-history-card';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import { CoachStatusDialog } from './coach-status-dialog';
import type { Coach } from './types';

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

export function CoachStatusHistoryTab({
    coach,
    statusHistory,
}: {
    coach: Coach;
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
            <CoachStatusDialog
                coach={coach}
                open={statusOpen}
                onOpenChange={setStatusOpen}
            />
        </>
    );
}
