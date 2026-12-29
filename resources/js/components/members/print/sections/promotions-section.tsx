import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { PrintEmptyText } from '@/components/print/profile/print-table';
import type { PrintColumn } from '@/components/print/profile/print-table';
import { formatRupees } from '@/components/shared/promotions/format-rupees';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { hasPrintableValue } from '@/lib/print-values';
import { resolveRankLabel } from '@/lib/ranks';
import type { RankOption } from '@/lib/ranks';
import { hasPromotionFields, hasRewardFields } from '../helpers';
import { DeferredPrintSection } from '../print-section';
import { PromotionRecordsTable } from '../promotion-records-table';
import type { PrintPromotion } from '../types';

const DATE_CELL =
    'p-3 align-top text-xs leading-4 break-words text-foreground print:p-2 print:text-[9px]';

const REWARD_COLUMNS: PrintColumn<PrintPromotion>[] = [
    {
        label: 'Cash reward amount',
        value: (row) =>
            row.cash_reward_amount && formatRupees(row.cash_reward_amount),
        hideWhenEmpty: true,
        headClassName: 'w-[35%] p-2 align-top',
        cellClassName: 'p-3 align-top font-medium text-foreground print:p-2',
    },
    {
        label: 'Cash reward date',
        value: (row) => formatDate(row.cash_reward_date),
        hideWhenEmpty: true,
        headClassName: 'w-[25%] p-2 align-top',
        cellClassName: DATE_CELL,
    },
];

function RankChange({
    record,
    ranks,
}: {
    record: PrintPromotion;
    ranks: RankOption[];
}) {
    const { t } = useTranslation();
    const { locale } = usePage().props;

    return (
        <>
            <div className="leading-5 font-medium break-words text-foreground print:leading-4">
                {resolveRankLabel(record.to_rank, ranks, locale)}
            </div>
            {hasPrintableValue(record.from_rank) && (
                <div className="mt-1 text-xs leading-4 break-words text-muted-foreground print:text-[9px]">
                    {t('From rank')}:{' '}
                    {resolveRankLabel(record.from_rank, ranks, locale)}
                </div>
            )}
        </>
    );
}

function promotionColumns(ranks: RankOption[]): PrintColumn<PrintPromotion>[] {
    return [
        {
            label: 'Promotion',
            value: (row) => <RankChange record={row} ranks={ranks} />,
            headClassName: 'p-2 align-top',
            cellClassName: 'p-3 align-top print:p-2',
        },
        {
            label: 'Promotion date',
            value: (row) => formatDate(row.promotion_date),
            hideWhenEmpty: true,
            headClassName: 'w-[20%] p-2 align-top',
            cellClassName: DATE_CELL,
        },
    ];
}

function RecordGroup({
    title,
    children,
}: {
    title: string;
    children: ReactNode;
}) {
    return (
        <div className="space-y-2">
            <h3 className="text-sm font-semibold text-foreground">{title}</h3>
            {children}
        </div>
    );
}

/** One record can be both a promotion and a reward, and is then listed under each. */
export function PromotionsSection({
    promotions,
    ranks,
}: {
    promotions: PrintPromotion[];
    ranks: RankOption[];
}) {
    const { t } = useTranslation();
    const promotionRows = promotions.filter(hasPromotionFields);
    const rewardRows = promotions.filter(hasRewardFields);

    return (
        <DeferredPrintSection
            title={t('Promotions / rewards')}
            data="promotions"
        >
            {promotions.length === 0 ? (
                <PrintEmptyText>{t('No promotions yet.')}</PrintEmptyText>
            ) : (
                <div className="space-y-4">
                    <RecordGroup title={t('Promotions')}>
                        {promotionRows.length === 0 ? (
                            <PrintEmptyText>
                                {t('No promotions yet.')}
                            </PrintEmptyText>
                        ) : (
                            <PromotionRecordsTable
                                records={promotionRows}
                                columns={promotionColumns(ranks)}
                                details={(row) => [
                                    { label: 'Reason', value: row.reason },
                                    {
                                        label: 'Remarks',
                                        value: row.remarks,
                                        muted: true,
                                    },
                                ]}
                            />
                        )}
                    </RecordGroup>
                    <RecordGroup title={t('Rewards')}>
                        {rewardRows.length === 0 ? (
                            <PrintEmptyText>
                                {t('No rewards yet.')}
                            </PrintEmptyText>
                        ) : (
                            <PromotionRecordsTable
                                records={rewardRows}
                                columns={REWARD_COLUMNS}
                                details={(row) => [
                                    {
                                        label: 'Cash reward reference',
                                        value: row.cash_reward_reference,
                                    },
                                    {
                                        label: 'Remarks',
                                        value: row.cash_reward_remarks,
                                        muted: true,
                                    },
                                ]}
                            />
                        )}
                    </RecordGroup>
                </div>
            )}
        </DeferredPrintSection>
    );
}
