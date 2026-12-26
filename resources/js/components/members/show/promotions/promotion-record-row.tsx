import { router } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { EvidenceSummary } from '@/components/shared/promotions/evidence-summary';
import {
    RecordRow,
    ValueOrDash,
} from '@/components/shared/promotions/record-row';
import type { PromotionMode } from '@/components/shared/promotions/types';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { resolveRankLabel } from '@/lib/ranks';
import { visibleEvidences } from './evidence';
import { EvidenceTable } from './evidence-table';
import { PromotionDialog } from './promotion-dialog';
import type { PromotionRecord, PromotionsContext } from './types';

export function PromotionRecordRow({
    number,
    view,
    record,
    context,
    isExpanded,
    onToggle,
}: {
    number: number;
    view: PromotionMode;
    record: PromotionRecord;
    context: PromotionsContext;
    isExpanded: boolean;
    onToggle: () => void;
}) {
    const { t } = useTranslation();
    const { ranks, sources } = context;
    const rankName = (rank: string | null) =>
        resolveRankLabel(rank, ranks, '') || t('Unknown');
    const evidenceItems = visibleEvidences(record.evidences, sources).map(
        (evidence) => ({
            medalType: evidence.achievement?.medal_type ?? evidence.medal_type,
            eventName: evidence.event?.name ?? t('Event'),
            tournamentName: evidence.tournament?.name,
        }),
    );

    function deleteRecord(): void {
        router.delete(`/members/${context.memberId}/promotions/${record.id}`, {
            onSuccess: context.onSaved,
        });
    }

    return (
        <RecordRow
            number={number}
            view={view}
            record={record}
            fromRankName={rankName(record.from_rank)}
            toRankName={rankName(record.to_rank)}
            amount={
                <ValueOrDash
                    value={
                        record.cash_reward_amount &&
                        `₹${record.cash_reward_amount}`
                    }
                />
            }
            evidenceSummary={<EvidenceSummary items={evidenceItems} />}
            evidenceTable={
                <EvidenceTable evidences={record.evidences} sources={sources} />
            }
            recordedBy={record.recorded_by_name}
            isExpanded={isExpanded}
            onToggle={onToggle}
            actions={
                <>
                    <PromotionDialog
                        context={context}
                        promotion={record}
                        mode={
                            record.record_type === 'reward'
                                ? 'reward'
                                : 'promotion'
                        }
                    />
                    <Button variant="ghost" size="icon" onClick={deleteRecord}>
                        <Trash2 className="size-4" />
                    </Button>
                </>
            }
        />
    );
}
