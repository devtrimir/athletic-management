import { Fragment } from 'react';
import { hasPrintableValue } from '@/lib/print-values';
import { resolveRankLabel } from '@/lib/ranks';
import type { RankOption } from '@/lib/ranks';
import { formatDate, hasAnyValue } from '../../helpers';
import { HeadCell, PrintTable, SerialCell, TextCell } from '../../print-table';
import type { CoachPromotion } from '../../types';
import { RecordDetailsRow } from './record-details-row';

export function PromotionsTable({
    rows,
    ranks,
    locale,
    t,
    showPlayers,
}: {
    rows: CoachPromotion[];
    ranks: RankOption[];
    locale: string;
    t: (key: string) => string;
    showPlayers: boolean;
}) {
    const showDate = hasAnyValue(rows, (row) => row.promotion_date);
    const rankName = (rank: string | null) =>
        resolveRankLabel(rank, ranks, '') || '—';

    return (
        <PrintTable
            head={
                <>
                    <HeadCell className="w-10">{t('S. No.')}</HeadCell>
                    <HeadCell>{t('Promotion')}</HeadCell>
                    {showDate && (
                        <HeadCell className="w-[20%]">
                            {t('Promotion date')}
                        </HeadCell>
                    )}
                </>
            }
        >
            {rows.map((row, index) => (
                <Fragment key={row.id}>
                    <tr className="align-middle odd:bg-muted/10">
                        <SerialCell
                            number={index + 1}
                            className="text-center"
                        />
                        <td className="border p-1.5 align-middle print:p-1">
                            <div className="leading-5 font-medium break-words text-foreground print:leading-4">
                                {hasPrintableValue(row.from_rank) && (
                                    <>
                                        {rankName(row.from_rank)}
                                        <span className="mx-1.5 text-muted-foreground">
                                            &rarr;
                                        </span>
                                    </>
                                )}
                                {rankName(row.to_rank)}
                            </div>
                        </td>
                        {showDate && (
                            <TextCell className="leading-4 break-words">
                                {formatDate(row.promotion_date)}
                            </TextCell>
                        )}
                    </tr>
                    <RecordDetailsRow
                        record={row}
                        items={[
                            { label: t('Reason'), value: row.reason },
                            {
                                label: t('Remarks'),
                                value: row.remarks,
                                muted: true,
                            },
                        ]}
                        colSpan={showDate ? 3 : 2}
                        locale={locale}
                        t={t}
                        showPlayers={showPlayers}
                    />
                </Fragment>
            ))}
        </PrintTable>
    );
}
