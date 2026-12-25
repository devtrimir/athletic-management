import { Fragment } from 'react';
import { teamOrIndividualLabel } from '@/lib/coach';
import {
    computeRowSpans,
    formatTournamentDateRange,
    groupRowsBy,
    humanize,
    tierLabel,
} from '../../helpers';
import {
    HeadCell,
    PrintTable,
    ResultCell,
    SerialCell,
    TextCell,
} from '../../print-table';
import type { MemberPlayingAchievementRecord } from '../../types';

type Translate = (key: string) => string;

function tournamentKey({
    tournament,
    session,
}: MemberPlayingAchievementRecord): string {
    return [
        tournament.name,
        session.name,
        formatTournamentDateRange(tournament),
        tournament.venue,
    ].join('|');
}

function resultLabel(
    { medal_type: medal, position }: MemberPlayingAchievementRecord,
    t: Translate,
): string | null {
    if (medal) {
        return humanize(medal);
    }

    return position ? `${t('Position')}: ${position}` : null;
}

/** Achievements from the linked athlete record; the tournament cells span all its events. */
export function MemberAchievementsTable({
    records,
    locale,
    t,
}: {
    records: MemberPlayingAchievementRecord[];
    locale: string;
    t: Translate;
}) {
    const groups = groupRowsBy(records, tournamentKey);
    const orderedIds = groups.flatMap(({ rows }) => rows.map(({ id }) => id));

    return (
        <PrintTable
            head={
                <>
                    <HeadCell className="w-10">{t('S. No.')}</HeadCell>
                    <HeadCell>{t('Tournament')}</HeadCell>
                    <HeadCell className="w-[14%]">{t('Venue')}</HeadCell>
                    <HeadCell className="w-[12%] whitespace-nowrap">
                        {t('Date')}
                    </HeadCell>
                    <HeadCell className="w-[10%] whitespace-nowrap">
                        {t('Tier')}
                    </HeadCell>
                    <HeadCell className="w-[10%] whitespace-nowrap">
                        {t('Session')}
                    </HeadCell>
                    <HeadCell>{t('Event')}</HeadCell>
                    <HeadCell className="w-[10%] whitespace-nowrap">
                        {t('Event type')}
                    </HeadCell>
                    <HeadCell className="w-[14%]">{t('Result')}</HeadCell>
                </>
            }
        >
            {groups.map(({ key, rows }) => {
                const kindSpans = computeRowSpans(
                    rows,
                    (record) => record.event_kind,
                );

                return (
                    <Fragment key={key}>
                        {rows.map((record, index) => (
                            <tr
                                key={record.id}
                                className="align-middle odd:bg-muted/10 print:break-inside-avoid"
                            >
                                <SerialCell
                                    number={orderedIds.indexOf(record.id) + 1}
                                />
                                {index === 0 && (
                                    <TournamentCells
                                        record={record}
                                        rowSpan={rows.length}
                                        locale={locale}
                                        t={t}
                                    />
                                )}
                                <TextCell className="font-medium">
                                    {record.event.name}
                                </TextCell>
                                {kindSpans[index] > 0 && (
                                    <TextCell
                                        rowSpan={kindSpans[index]}
                                        className="whitespace-nowrap"
                                    >
                                        {teamOrIndividualLabel(
                                            record.event_kind,
                                            t,
                                        )}
                                    </TextCell>
                                )}
                                <ResultCell>
                                    {resultLabel(record, t)}
                                </ResultCell>
                            </tr>
                        ))}
                    </Fragment>
                );
            })}
        </PrintTable>
    );
}

function TournamentCells({
    record: { tournament, session },
    rowSpan,
    locale,
    t,
}: {
    record: MemberPlayingAchievementRecord;
    rowSpan: number;
    locale: string;
    t: Translate;
}) {
    return (
        <>
            <td
                className="border p-1.5 text-center align-middle print:p-1"
                rowSpan={rowSpan}
            >
                <div className="leading-5 font-medium break-words text-foreground print:leading-4">
                    {tournament.name}
                </div>
            </td>
            <TextCell rowSpan={rowSpan} className="break-words">
                {tournament.venue}
            </TextCell>
            <TextCell rowSpan={rowSpan} className="whitespace-nowrap">
                {formatTournamentDateRange(tournament)}
            </TextCell>
            <TextCell rowSpan={rowSpan} className="whitespace-nowrap">
                {tierLabel(tournament, locale, t)}
            </TextCell>
            <TextCell
                rowSpan={rowSpan}
                className="text-center whitespace-nowrap"
            >
                {session.name}
            </TextCell>
        </>
    );
}
