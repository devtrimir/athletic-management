import { useState } from 'react';
import { StatusChangeModal } from '@/components/members/status-change-modal';
import { StatusHistoryCard } from '@/components/shared/status-history-card';
import type { StatusEntry } from '@/components/shared/status-history-card';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import { statusLabel } from '@/lib/service-status';
import type { Member } from './types';

export function StatusHistoryTab({
    member,
    statusHistory,
}: {
    member: Member;
    statusHistory?: StatusEntry[];
}) {
    const { t } = useTranslation();
    const [statusOpen, setStatusOpen] = useState(false);

    return (
        <>
            <StatusHistoryCard
                entries={statusHistory}
                renderStatus={(status) => (
                    <Badge variant="outline">{statusLabel(status, t)}</Badge>
                )}
                onChangeStatus={() => setStatusOpen(true)}
            />
            <StatusChangeModal
                member={member}
                open={statusOpen}
                onOpenChange={setStatusOpen}
            />
        </>
    );
}
