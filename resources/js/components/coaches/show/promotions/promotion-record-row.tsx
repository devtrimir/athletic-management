import { Pencil, Trash2 } from 'lucide-react';
import { EvidenceSummary } from '@/components/shared/promotions/evidence-summary';
import { RecordRow } from '@/components/shared/promotions/record-row';
import type {
    OrderedRankOption,
    PromotionMode,
} from '@/components/shared/promotions/types';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { resolveRankLabel } from '@/lib/ranks';
import { wonMedals } from './evidence-options';
import { CoachEvidenceTable } from './evidence-table';
import type { CoachPromotion } from './types';

function formatRupees(amount: string | null | undefined): string {
    if (!amount) {
        return '—';
    }

    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2,
    }).format(Number(amount));
}

export function CoachPromotionRow({
    number,
    view,
    record,
    ranks,
    isExpanded,
    onToggle,
    onEdit,
    onDelete,
}: {
    number: number;
    view: PromotionMode;
    record: CoachPromotion;
    ranks: OrderedRankOption[];
    isExpanded: boolean;
    onToggle: () => void;
    onEdit: () => void;
    onDelete: () => void;
}) {
    const { t } = useTranslation();
    const evidences = record.evidences;
    const rankName = (rank: string | null) =>
        resolveRankLabel(rank, ranks, '') || '—';
    const evidenceItems = evidences.map((evidence) => ({
        medalType:
            evidence.achievement?.medal_type ??
            wonMedals(evidence.medal_counts)[0]?.[0],
        eventName: evidence.event?.name ?? evidence.team?.name ?? t('Event'),
        tournamentName: evidence.tournament?.name,
    }));

    return (
        <RecordRow
            number={number}
            view={view}
            record={record}
            fromRankName={rankName(record.from_rank)}
            toRankName={rankName(record.to_rank)}
            amount={
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                    {formatRupees(record.cash_reward_amount)}
                </span>
            }
            evidenceSummary={<EvidenceSummary items={evidenceItems} />}
            evidenceTable={<CoachEvidenceTable evidences={evidences} />}
            recordedBy={record.recorder?.name ?? record.recorded_by_name}
            isExpanded={isExpanded}
            onToggle={onToggle}
            actions={
                <>
                    <Button variant="ghost" size="sm" onClick={onEdit}>
                        <Pencil className="mr-1.5 size-3.5" />
                        {t('Edit')}
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={onDelete}
                        title={t('Delete')}
                    >
                        <Trash2 className="size-4" />
                    </Button>
                </>
            }
        />
    );
}
