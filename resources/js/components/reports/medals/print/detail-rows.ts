import { groupMedals, isTeamMedal } from '../details/medal-groups';
import type { MedalRow } from '../types';

/** Number of rows a cell covers. Undefined when a cell above covers this row. */
type RowSpan = number | undefined;

export type DetailRow = {
    row: MedalRow;
    isTeam: boolean;
    serial: number;
    /** Set on the first row of each tier. */
    tierHeading: string | null;
    spans: {
        /** Serial number and event. */
        entry: RowSpan;
        medal: RowSpan;
        sport: RowSpan;
        tournament: RowSpan;
        session: RowSpan;
    };
};

/** Neighbouring rows with the same key share one cell. */
function rowSpans(keys: string[]): RowSpan[] {
    return keys.map((key, index) => {
        if (index > 0 && keys[index - 1] === key) {
            return undefined;
        }

        let end = index + 1;

        while (end < keys.length && keys[end] === key) {
            end++;
        }

        return end - index;
    });
}

/** What rows must have in common to share a cell; each key narrows the one before. */
function cellKeys(
    { row, isTeam, serial }: Omit<DetailRow, 'spans'>,
    otherTier: string,
) {
    const { tournament, sport, medal_type: medal } = row;
    const session = JSON.stringify([
        tournament.tier_label ?? otherTier,
        row.session_name,
    ]);
    const tournamentKey = JSON.stringify([
        session,
        medal,
        tournament.name,
        tournament.date_from,
        tournament.date_to,
    ]);

    return {
        session,
        // A team's medal stands alone; equal medals of other athletes share a cell.
        medal: isTeam ? `team:${serial}` : JSON.stringify([session, medal]),
        tournament: tournamentKey,
        sport: JSON.stringify([tournamentKey, sport.name]),
    };
}

/** The rows of the details table, with the cells that several rows share. */
export function detailRows(rows: MedalRow[], otherTier: string): DetailRow[] {
    const numbered = groupMedals(rows, 1, otherTier).flatMap((group) =>
        group.rows.map((row, index) => ({
            row,
            isTeam: isTeamMedal(row),
            serial: group.serial,
            tierHeading: index === 0 ? group.tierHeading : null,
        })),
    );
    const keys = numbered.map((detail) => cellKeys(detail, otherTier));
    const entrySpans = rowSpans(
        numbered.map(({ isTeam, serial }, index) =>
            isTeam ? `team:${serial}` : `row:${index}`,
        ),
    );
    const medalSpans = rowSpans(keys.map(({ medal }) => medal));
    const sportSpans = rowSpans(keys.map(({ sport }) => sport));
    const tournamentSpans = rowSpans(keys.map(({ tournament }) => tournament));
    const sessionSpans = rowSpans(keys.map(({ session }) => session));

    return numbered.map((detail, index) => ({
        ...detail,
        spans: {
            entry: entrySpans[index],
            medal: medalSpans[index],
            sport: sportSpans[index],
            tournament: tournamentSpans[index],
            session: sessionSpans[index],
        },
    }));
}
