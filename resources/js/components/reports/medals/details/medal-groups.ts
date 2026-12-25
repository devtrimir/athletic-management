import type { MedalRow } from '../types';

export type MedalGroup = {
    serial: number;
    isTeam: boolean;
    /** The players of a team share one medal; other medals have one row. */
    rows: MedalRow[];
    /** Set on the first medal of each tier. */
    tierHeading: string | null;
};

export function isTeamMedal(row: MedalRow): boolean {
    return row.event.event_type === 'team';
}

/** The same for all rows that belong to one medal. */
function medalKey(row: MedalRow): string {
    if (!isTeamMedal(row)) {
        return `individual:${row.id}:${row.member.id}`;
    }

    const { tournament, event, medal_type: medal, position } = row;

    return `team:${tournament.id}:${event.id}:${medal}:${position ?? ''}`;
}

/** Joins neighbouring rows of the same medal and numbers the medals. */
export function groupMedals(
    rows: MedalRow[],
    firstSerial: number,
    otherTier: string,
): MedalGroup[] {
    const groups: MedalGroup[] = [];
    let previousKey = '';
    let previousTier = '';

    for (const row of rows) {
        const key = medalKey(row);

        if (key === previousKey) {
            groups[groups.length - 1].rows.push(row);
            continue;
        }

        const tier = row.tournament.tier_label ?? otherTier;

        groups.push({
            serial: firstSerial + groups.length,
            isTeam: isTeamMedal(row),
            rows: [row],
            tierHeading: tier === previousTier ? null : tier,
        });
        previousKey = key;
        previousTier = tier;
    }

    return groups;
}
