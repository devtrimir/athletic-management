import type { ReactNode } from 'react';
import { rowSpans } from '@/components/data-table/row-spans';
import type { RowSpan } from '@/components/data-table/row-spans';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { formatRupees } from './format-rupees';
import { MedalCounts } from './medal-counts';
import { RecordTypeBadge } from './promotion-badges';
import { ValueOrDash } from './record-row';
import { recordsByEvent, rewardDate } from './records-by-event';
import type { EventAwards, RecordEvent } from './records-by-event';
import { RecordsTableFrame } from './records-table-frame';
import type { PromotionRecordBase } from './types';

type Row = EventAwards<PromotionRecordBase>;

/**
 * What each event brought: the promotion and the cash reward next to each other.
 * One that was given for several events has one cell for all of them.
 */
export function ByEventTable<T extends PromotionRecordBase>({
    records,
    eventsOf,
    rankName,
    showTeam = false,
}: {
    records: T[];
    eventsOf: (record: T) => RecordEvent[];
    rankName: (rank: string | null) => string;
    /** A coach can have several teams at one event. */
    showTeam?: boolean;
}) {
    const { t } = useTranslation();
    const rows = recordsByEvent(records, eventsOf);
    // An empty cell uses the key of its row, so it is never merged.
    const promotionSpans = rowSpans(
        rows.map(({ key, promotion }) => String(promotion?.id ?? key)),
    );
    const rewardSpans = rowSpans(
        rows.map(({ key, reward }) => String(reward?.id ?? key)),
    );
    const headings = [
        t('No.'),
        t('Medal'),
        t('Event'),
        t('Tournament'),
        ...(showTeam ? [t('Team')] : []),
        t('Type'),
        t('From rank'),
        t('To rank'),
        t('Promotion date'),
        t('Order number / Reason'),
        t('Reward amount'),
        t('Reward date'),
        t('Reference'),
    ];

    return (
        <RecordsTableFrame headings={headings}>
            {rows.map((row, index) => (
                <tr
                    key={row.key}
                    className="border-b align-middle last:border-0"
                >
                    <Cell>{index + 1}</Cell>
                    <EventCells event={row.event} showTeam={showTeam} />
                    <Cell>
                        <RecordTypeBadge type={awardType(row)} />
                    </Cell>
                    <PromotionCells
                        promotion={row.promotion}
                        rowSpan={promotionSpans[index]}
                        rankName={rankName}
                    />
                    <RewardCells
                        reward={row.reward}
                        rowSpan={rewardSpans[index]}
                    />
                </tr>
            ))}
        </RecordsTableFrame>
    );
}

function awardType({
    promotion,
    reward,
}: Row): PromotionRecordBase['record_type'] {
    if (promotion && reward) {
        return 'promotion_reward';
    }

    return promotion ? 'promotion' : 'reward';
}

function EventCells({
    event,
    showTeam,
}: {
    event: RecordEvent | null;
    showTeam: boolean;
}) {
    return (
        <>
            <Cell>
                <MedalCounts medalCounts={event?.medalCounts} />
            </Cell>
            <Cell>
                <ValueOrDash value={event?.name} />
            </Cell>
            <Cell>
                <ValueOrDash value={event?.tournament} />
            </Cell>
            {showTeam && (
                <Cell>
                    <ValueOrDash value={event?.team} />
                </Cell>
            )}
        </>
    );
}

function PromotionCells({
    promotion,
    rowSpan,
    rankName,
}: {
    promotion: Row['promotion'];
    rowSpan: RowSpan;
    rankName: (rank: string | null) => string;
}) {
    if (rowSpan === undefined) {
        return null;
    }

    return (
        <>
            <Cell rowSpan={rowSpan}>
                <ValueOrDash
                    value={promotion && rankName(promotion.from_rank)}
                />
            </Cell>
            <Cell rowSpan={rowSpan}>
                <ValueOrDash value={promotion && rankName(promotion.to_rank)} />
            </Cell>
            <Cell rowSpan={rowSpan}>
                <ValueOrDash value={formatDate(promotion?.promotion_date)} />
            </Cell>
            <Cell rowSpan={rowSpan}>
                <ValueOrDash value={promotion?.reason || promotion?.remarks} />
            </Cell>
        </>
    );
}

function RewardCells({
    reward,
    rowSpan,
}: {
    reward: Row['reward'];
    rowSpan: RowSpan;
}) {
    if (rowSpan === undefined) {
        return null;
    }

    return (
        <>
            <Cell rowSpan={rowSpan}>
                <span className="font-semibold">
                    <ValueOrDash
                        value={
                            reward?.cash_reward_amount &&
                            formatRupees(reward.cash_reward_amount)
                        }
                    />
                </span>
            </Cell>
            <Cell rowSpan={rowSpan}>
                <ValueOrDash value={reward && formatDate(rewardDate(reward))} />
            </Cell>
            <Cell rowSpan={rowSpan}>
                <ValueOrDash value={reward?.cash_reward_reference} />
            </Cell>
        </>
    );
}

function Cell({
    rowSpan,
    children,
}: {
    rowSpan?: number;
    children: ReactNode;
}) {
    return (
        <td
            rowSpan={rowSpan}
            className="border-r border-slate-100 px-2 py-1.5 text-xs last:border-r-0 dark:border-slate-700"
        >
            {children}
        </td>
    );
}
