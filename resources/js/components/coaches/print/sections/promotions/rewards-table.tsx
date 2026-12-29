import { Fragment } from 'react';
import { formatRupees } from '@/components/shared/promotions/format-rupees';
import { formatDate, hasAnyValue } from '../../helpers';
import { HeadCell, PrintTable, SerialCell, TextCell } from '../../print-table';
import type { CoachPromotion } from '../../types';
import { RecordDetailsRow } from './record-details-row';

/** The main column is the amount, or the reference when no reward has an amount. */
export function RewardsTable({
    rows,
    locale,
    t,
    showPlayers,
}: {
    rows: CoachPromotion[];
    locale: string;
    t: (key: string) => string;
    showPlayers: boolean;
}) {
    const showAmount = hasAnyValue(rows, (row) => row.cash_reward_amount);
    const showDate = hasAnyValue(rows, (row) => row.cash_reward_date);

    function mainText(row: CoachPromotion): string | null {
        if (!showAmount) {
            return row.cash_reward_reference;
        }

        return formatRupees(row.cash_reward_amount);
    }

    return (
        <PrintTable
            head={
                <>
                    {/* A share of the width; a fixed one would take all that is left over. */}
                    <HeadCell className="w-[1%] whitespace-nowrap">
                        {t('S. No.')}
                    </HeadCell>
                    {showAmount ? (
                        <HeadCell className="w-[35%]">
                            {t('Cash reward amount')}
                        </HeadCell>
                    ) : (
                        <HeadCell>{t('Cash reward reference')}</HeadCell>
                    )}
                    {showDate && (
                        <HeadCell className="w-[25%]">
                            {t('Cash reward date')}
                        </HeadCell>
                    )}
                </>
            }
        >
            {rows.map((row, index) => (
                <Fragment key={row.id}>
                    <tr className="align-middle odd:bg-muted/10">
                        <SerialCell number={index + 1} />
                        <td className="border p-1.5 align-middle font-medium text-foreground print:p-1">
                            {mainText(row) || '—'}
                        </td>
                        {showDate && (
                            <TextCell className="leading-4 break-words">
                                {formatDate(row.cash_reward_date)}
                            </TextCell>
                        )}
                    </tr>
                    <RecordDetailsRow
                        record={row}
                        items={[
                            {
                                label: t('Cash reward reference'),
                                value: showAmount
                                    ? row.cash_reward_reference
                                    : null,
                            },
                            {
                                label: t('Remarks'),
                                value: row.cash_reward_remarks,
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
