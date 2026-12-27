import type {
    LedgerRow,
    LedgerTotals,
    LevelGroup,
    MedalCounts,
    SessionTotals,
} from './types';

const NO_LEVEL = 'NO_LEVEL';

type ScoredRow = {
    scoring: Pick<LedgerRow['scoring'], 'total_points' | 'game_level'>;
};

function groupRows<Row>(
    rows: Row[],
    keyOf: (row: Row) => string,
): Map<string, Row[]> {
    const groups = new Map<string, Row[]>();

    for (const row of rows) {
        const key = keyOf(row);
        const group = groups.get(key) ?? [];

        group.push(row);
        groups.set(key, group);
    }

    return groups;
}

export function ledgerTotals(rows: LedgerRow[]): LedgerTotals {
    const medals: MedalCounts = { GOLD: 0, SILVER: 0, BRONZE: 0, MERIT: 0 };
    const totals: LedgerTotals = {
        points: 0,
        participation_count: rows.length,
        achievement_count: 0,
        award_count: 0,
        medals,
    };

    for (const row of rows) {
        totals.points += row.scoring.total_points;
        totals.award_count += row.awards.length;

        if (row.achievement === null) {
            continue;
        }

        totals.achievement_count += 1;

        if (row.achievement.medal_type in medals) {
            medals[row.achievement.medal_type as keyof MedalCounts] += 1;
        }
    }

    return totals;
}

/** Newest session first. */
export function sessionTotals(rows: LedgerRow[]): SessionTotals[] {
    const groups = groupRows(rows, (row) => String(row.session.id ?? '0'));

    return Array.from(groups.values())
        .map((sessionRows) => ({
            session: sessionRows[0].session,
            ...ledgerTotals(sessionRows),
        }))
        .sort(
            (left, right) => (right.session.id ?? 0) - (left.session.id ?? 0),
        );
}

/** Highest points first, with unclassified events always last. */
export function levelGroups<Row extends ScoredRow>(
    rows: Row[],
    t: (key: string) => string,
): LevelGroup<Row>[] {
    const groups = groupRows(rows, (row) => row.scoring.game_level ?? NO_LEVEL);

    return Array.from(groups, ([key, levelRows]) => ({
        key,
        label: levelRows[0].scoring.game_level ?? t('Not classified'),
        points: levelRows.reduce(
            (sum, row) => sum + row.scoring.total_points,
            0,
        ),
        rows: levelRows,
    })).sort(
        (left, right) =>
            Number(left.key === NO_LEVEL) - Number(right.key === NO_LEVEL) ||
            right.points - left.points,
    );
}
