import { CalendarDays } from 'lucide-react';
import { Fragment } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate, formatDateRange } from '@/lib/dates';
import type { Tournament } from './types';

type Detail = { label: string; value: ReactNode };

/** Two details side by side in each row. */
export function TournamentDetailsTable({
    tournament,
}: {
    tournament: Tournament;
}) {
    const { t } = useTranslation();
    const rows = inPairs(tournamentDetails(tournament, t));

    return (
        <table className="min-w-full table-fixed text-sm">
            <tbody className="divide-y">
                {rows.map((details) => (
                    <tr key={details[0].label} className="align-top">
                        {details.map(({ label, value }) => (
                            <Fragment key={label}>
                                <th className="w-32 bg-muted/20 px-2.5 py-2 text-left text-[11px] font-medium tracking-wide text-muted-foreground uppercase sm:w-40">
                                    {label}
                                </th>
                                <td className="px-2.5 py-2 text-sm font-medium">
                                    {value ?? (
                                        <span className="text-muted-foreground">
                                            —
                                        </span>
                                    )}
                                </td>
                            </Fragment>
                        ))}
                        {details.length === 1 && (
                            <>
                                <th className="w-32 bg-muted/20 px-2.5 py-2 sm:w-40" />
                                <td className="px-2.5 py-2" />
                            </>
                        )}
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

function inPairs(details: Detail[]): Detail[][] {
    const pairs: Detail[][] = [];

    for (let index = 0; index < details.length; index += 2) {
        pairs.push(details.slice(index, index + 2));
    }

    return pairs;
}

function gameLevelLabel(
    gameLevel: Tournament['game_level'],
    t: (key: string) => string,
): string {
    if (!gameLevel?.name) {
        return t('No game level set');
    }

    return gameLevel.version
        ? `${gameLevel.name} · v${gameLevel.version}`
        : gameLevel.name;
}

function tournamentDetails(
    tournament: Tournament,
    t: (key: string) => string,
): Detail[] {
    const { date_from: from, date_to: to, sport } = tournament;

    return [
        { label: t('Schedule'), value: formatDateRange(from, to) },
        { label: t('Venue'), value: tournament.venue ?? '—' },
        { label: t('Session'), value: tournament.session?.name ?? '—' },
        { label: t('Tier'), value: tournament.tier?.label ?? '—' },
        {
            label: t('Game level'),
            value: gameLevelLabel(tournament.game_level, t),
        },
        ...(sport ? [{ label: t('Sport'), value: sport.name }] : []),
        { label: t('Date from'), value: formatDate(from, '—') },
        { label: t('Date to'), value: formatDate(to, '—') },
        {
            label: t('Created'),
            value: (
                <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5 text-muted-foreground" />
                    {formatDate(tournament.created_at, '—')}
                </span>
            ),
        },
        { label: t('Raw date text'), value: tournament.raw_date_text },
    ];
}
