import { ChevronDown, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { ConfidentialDocumentPreview } from '@/components/shared/confidential-document-preview';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { RecordTypeBadge } from './promotion-badges';
import type { PromotionMode, PromotionRecordBase } from './types';

const CELL = 'border-r border-slate-100 px-2 py-1.5';

type RowEvidence = {
    summary: ReactNode;
    /** Full evidence list, shown below the row while it is expanded. */
    table: ReactNode;
    isExpanded: boolean;
    onToggle: () => void;
};

type Props = {
    number: number;
    view: PromotionMode;
    record: PromotionRecordBase;
    fromRankName: string;
    toRankName: string;
    amount: ReactNode;
    /** Left out for records that need no evidence. */
    evidence?: RowEvidence;
    recordedBy: string | null | undefined;
    /** Edit and delete buttons. */
    actions: ReactNode;
};

export function RecordRow({
    number,
    view,
    record,
    fromRankName,
    toRankName,
    amount,
    evidence,
    recordedBy,
    actions,
}: Props) {
    const { t } = useTranslation();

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
                    <PromotionCells
                        record={record}
                        fromRankName={fromRankName}
                        toRankName={toRankName}
                    />
                ) : (
                    <RewardCells record={record} amount={amount} />
                )}
                {evidence && <td className={CELL}>{evidence.summary}</td>}
                <td className={`${CELL} text-xs`}>
                    <ValueOrDash value={recordedBy} />
                </td>
                <td className="px-2 py-1.5">
                    <div className="flex items-center justify-end gap-1">
                        {evidence && <DetailsButton {...evidence} />}
                        {record.document && (
                            <ConfidentialDocumentPreview
                                document={record.document}
                                triggerLabel={t('View document')}
                            />
                        )}
                        {actions}
                    </div>
                </td>
            </tr>
            {evidence?.isExpanded ? (
                <tr className="border-b">
                    <td
                        className="px-2 py-1.5"
                        colSpan={view === 'promotion' ? 9 : 8}
                    >
                        {evidence.table}
                    </td>
                </tr>
            ) : null}
        </>
    );
}

function DetailsButton({
    isExpanded,
    onToggle,
}: Pick<RowEvidence, 'isExpanded' | 'onToggle'>) {
    const { t } = useTranslation();
    const Chevron = isExpanded ? ChevronDown : ChevronRight;

    return (
        <Button variant="ghost" size="sm" onClick={onToggle}>
            <Chevron className="mr-1 size-4" />
            {isExpanded ? t('Hide details') : t('Show details')}
        </Button>
    );
}

function PromotionCells({
    record,
    fromRankName,
    toRankName,
}: Pick<Props, 'record' | 'fromRankName' | 'toRankName'>) {
    const { t } = useTranslation();

    return (
        <>
            <td className={`${CELL} text-xs font-medium`}>{fromRankName}</td>
            <td className={`${CELL} text-xs font-medium`}>{toRankName}</td>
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

function RewardCells({ record, amount }: Pick<Props, 'record' | 'amount'>) {
    return (
        <>
            <td className={CELL}>
                {formatDate(record.cash_reward_date ?? record.promotion_date) ||
                    '—'}
            </td>
            <td className={`${CELL} text-xs`}>{amount}</td>
            <td className={`${CELL} text-xs`}>
                <ValueOrDash value={record.cash_reward_reference} />
            </td>
        </>
    );
}

export function ValueOrDash({ value }: { value: string | null | undefined }) {
    return value || <span className="text-muted-foreground">—</span>;
}
