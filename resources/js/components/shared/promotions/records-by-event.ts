import type { PromotionRecordBase } from './types';

/** An event a record was given for. */
export type RecordEvent = {
    /** The same for all records that were given for this event. */
    key: string;
    name: string;
    tournament: string | null | undefined;
    team?: string | null;
    /** Number of medals by type, such as `{ GOLD: 1 }`. */
    medalCounts: Record<string, number> | undefined;
};

export type EventAwards<T> = {
    key: string;
    /** Null for a record without an event. */
    event: RecordEvent | null;
    promotion: T | null;
    reward: T | null;
};

/**
 * One row per event, with the promotion and the cash reward it brought. A second
 * promotion or reward for the same event gets a row of its own. The events of one
 * promotion, and then those of one reward, follow each other so they can share cells.
 */
export function recordsByEvent<T extends PromotionRecordBase>(
    records: T[],
    eventsOf: (record: T) => RecordEvent[],
): EventAwards<T>[] {
    const groups = new Map<
        string,
        { event: RecordEvent | null; promotions: T[]; rewards: T[] }
    >();

    for (const record of records) {
        const events = eventsOf(record);

        for (const event of events.length > 0 ? events : [null]) {
            const key = event?.key ?? `record:${record.id}`;
            const group = groups.get(key) ?? {
                event,
                promotions: [],
                rewards: [],
            };

            // A combined record is both.
            if (record.record_type !== 'reward') {
                group.promotions.push(record);
            }

            if (record.record_type !== 'promotion') {
                group.rewards.push(record);
            }

            groups.set(key, group);
        }
    }

    return Array.from(groups, ([key, { event, promotions, rewards }]) =>
        Array.from(
            { length: Math.max(promotions.length, rewards.length) },
            (_, index) => ({
                key: `${key}#${index}`,
                event,
                promotion: promotions[index] ?? null,
                reward: rewards[index] ?? null,
            }),
        ),
    )
        .flat()
        .sort(compareRows);
}

/** Older records have no reward date of their own. */
export function rewardDate(record: PromotionRecordBase): string | null {
    return record.cash_reward_date ?? record.promotion_date;
}

/**
 * Promotions first, then the events with only a reward. Within a promotion the events
 * with a reward come last, next to the other events of that reward.
 * ponytail: a reward shared by several promotions can still be split into two cells;
 * order the promotions by their reward too if that happens in practice.
 */
function compareRows<T extends PromotionRecordBase>(
    a: EventAwards<T>,
    b: EventAwards<T>,
): number {
    return (
        Number(!a.promotion) - Number(!b.promotion) ||
        newestFirst(a.promotion, b.promotion, (row) => row.promotion_date) ||
        Number(Boolean(a.reward)) - Number(Boolean(b.reward)) ||
        newestFirst(a.reward, b.reward, rewardDate)
    );
}

/** The id keeps the rows of one record together when dates are equal. */
function newestFirst(
    a: PromotionRecordBase | null,
    b: PromotionRecordBase | null,
    dateOf: (record: PromotionRecordBase) => string | null,
): number {
    if (!a || !b) {
        return 0;
    }

    return (dateOf(b) ?? '').localeCompare(dateOf(a) ?? '') || b.id - a.id;
}
