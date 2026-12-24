import { router } from '@inertiajs/react';
import { ChevronDown, ChevronRight, Trash2 } from 'lucide-react';
import { ConfidentialDocumentPreview } from '@/components/shared/confidential-document-preview';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { resolveRankLabel } from '@/lib/ranks';
import { EvidenceSummaryCell } from './evidence-summary-cell';
import { EvidenceTable } from './evidence-table';
import { RecordTypeBadge } from './promotion-badges';
import { PromotionDialog } from './promotion-dialog';
import type {
    OrderedRankOption,
    PromotionMode,
    PromotionRecord,
    PromotionsContext,
} from './types';

const CELL = 'border-r border-slate-100 px-2 py-1.5';

export function PromotionRecordRow({
    number,
    view,
    record,
    context,
    columnCount,
    isExpanded,
    onToggle,
}: {
    number: number;
    view: PromotionMode;
    record: PromotionRecord;
    context: PromotionsContext;
    columnCount: number;
    isExpanded: boolean;
    onToggle: () => void;
}) {
    return (
        <>
            <tr className="border-b align-top hover:bg-slate-50/70 dark:hover:bg-slate-950">
                <td
                    className={`${CELL} text-sm text-slate-500 dark:border-slate-700`}
                >
                    {number}
                </td>
                <td className={CELL}>
                    <RecordTypeBadge type={record.record_type} />
                </td>
                {view === 'promotion' ? (
                    <PromotionCells record={record} ranks={context.ranks} />
                ) : (
                    <RewardCells record={record} />
                )}
                <td className={CELL}>
                    <EvidenceSummaryCell
                        evidences={record.evidences}
                        sources={context.sources}
                    />
                </td>
                <td className={`${CELL} text-xs`}>
                    <ValueOrDash value={record.recorded_by_name} />
                </td>
                <td className="px-2 py-1.5">
                    <RowActions
                        record={record}
                        context={context}
                        isExpanded={isExpanded}
                        onToggle={onToggle}
                    />
                </td>
            </tr>
            {isExpanded ? (
                <tr className="border-b">
                    <td className="px-2 py-1.5" colSpan={columnCount}>
                        <EvidenceTable
                            evidences={record.evidences}
                            sources={context.sources}
                        />
                    </td>
                </tr>
            ) : null}
        </>
    );
}

function PromotionCells({
    record,
    ranks,
}: {
    record: PromotionRecord;
    ranks: OrderedRankOption[];
}) {
    const { t } = useTranslation();

    return (
        <>
            <td className={`${CELL} text-xs font-medium`}>
                {resolveRankLabel(record.from_rank, ranks, '') || t('Unknown')}
            </td>
            <td className={`${CELL} text-xs font-medium`}>
                {resolveRankLabel(record.to_rank, ranks, '') || t('Unknown')}
            </td>
            <td className={CELL}>{formatDate(record.promotion_date) || '—'}</td>
            <td className={`${CELL} text-xs`}>
                <div className="space-y-1">
                    {record.reason ? (
                        <p className="leading-tight">{record.reason}</p>
                    ) : (
                        <p className="leading-tight text-muted-foreground">
                            {record.remarks || t('No reason provided')}
                        </p>
                    )}
                </div>
            </td>
        </>
    );
}

function RewardCells({ record }: { record: PromotionRecord }) {
    return (
        <>
            <td className={CELL}>
                {formatDate(record.cash_reward_date ?? record.promotion_date) ||
                    '—'}
            </td>
            <td className={`${CELL} text-xs`}>
                <ValueOrDash
                    value={
                        record.cash_reward_amount &&
                        `₹${record.cash_reward_amount}`
                    }
                />
            </td>
            <td className={`${CELL} text-xs`}>
                <ValueOrDash value={record.cash_reward_reference} />
            </td>
        </>
    );
}

function ValueOrDash({ value }: { value: string | null | undefined }) {
    return value || <span className="text-muted-foreground">—</span>;
}

function RowActions({
    record,
    context,
    isExpanded,
    onToggle,
}: {
    record: PromotionRecord;
    context: PromotionsContext;
    isExpanded: boolean;
    onToggle: () => void;
}) {
    const { t } = useTranslation();
    const Chevron = isExpanded ? ChevronDown : ChevronRight;

    function deleteRecord(): void {
        router.delete(`/members/${context.memberId}/promotions/${record.id}`, {
            onSuccess: context.onSaved,
        });
    }

    return (
        <div className="flex items-center justify-end gap-1">
            <Button variant="ghost" size="sm" onClick={onToggle}>
                <Chevron className="mr-1 size-4" />
                {isExpanded ? t('Hide details') : t('Show details')}
            </Button>
            {record.document && (
                <ConfidentialDocumentPreview
                    document={record.document}
                    triggerLabel={t('View document')}
                />
            )}
            <PromotionDialog
                context={context}
                promotion={record}
                mode={record.record_type === 'reward' ? 'reward' : 'promotion'}
            />
            <Button variant="ghost" size="icon" onClick={deleteRecord}>
                <Trash2 className="size-4" />
            </Button>
        </div>
    );
}
