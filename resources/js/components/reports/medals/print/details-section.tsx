import { usePage } from '@inertiajs/react';
import { Fragment } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import { formatDateRange } from '@/lib/dates';
import type { RankOption } from '@/lib/ranks';
import { resolveRankLabel } from '@/lib/ranks';
import type { MedalRow } from '../types';
import { detailRows } from './detail-rows';
import type { DetailRow } from './detail-rows';

const COLUMNS = [
    { heading: 'S. No.' },
    { heading: 'Medal', className: 'col-medal' },
    { heading: 'Athlete' },
    { heading: 'PNO', className: 'col-pno' },
    { heading: 'Rank' },
    { heading: 'Posting' },
    { heading: 'Sport' },
    { heading: 'Event / Weight' },
    { heading: 'Tournament' },
    { heading: 'Session' },
];

/** Prints nothing when a cell above covers this row. */
function SharedCell({
    rowSpan,
    children,
}: {
    rowSpan: number | undefined;
    children: ReactNode;
}) {
    return rowSpan === undefined ? null : <td rowSpan={rowSpan}>{children}</td>;
}

function MedalDetailRow({
    detail: { row, isTeam, serial, spans },
    ranks,
    locale,
}: {
    detail: DetailRow;
    ranks: RankOption[];
    locale: string;
}) {
    const { t } = useTranslation();
    const { member, event, tournament, medal_type: medal } = row;

    return (
        <tr>
            <SharedCell rowSpan={spans.entry}>{serial}</SharedCell>
            <SharedCell rowSpan={spans.medal}>
                <span
                    className={`medal-chip medal-chip-${medal.toLowerCase()}`}
                >
                    {t(medal)}
                </span>
            </SharedCell>
            <td>{member.full_name}</td>
            <td>{member.pno}</td>
            <td>{resolveRankLabel(member.rank, ranks, locale)}</td>
            <td>{member.unit_name}</td>
            <SharedCell rowSpan={spans.sport}>{row.sport.name}</SharedCell>
            <SharedCell rowSpan={spans.entry}>
                {event.weight_category ?? event.name}
                {isTeam && <div className="muted">{t('Team')}</div>}
            </SharedCell>
            <SharedCell rowSpan={spans.tournament}>
                {tournament.name}
                <div className="muted">
                    {formatDateRange(
                        tournament.date_from,
                        tournament.date_to,
                        ' - ',
                        '',
                    )}
                </div>
            </SharedCell>
            <SharedCell rowSpan={spans.session}>{row.session_name}</SharedCell>
        </tr>
    );
}

export function DetailsSection({
    rows,
    ranks,
}: {
    rows: MedalRow[];
    ranks: RankOption[];
}) {
    const { t } = useTranslation();
    const { locale = 'en' } = usePage().props as { locale?: string };

    return (
        <table>
            <thead>
                <tr>
                    {COLUMNS.map(({ heading, className }) => (
                        <th key={heading} className={className}>
                            {t(heading)}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {detailRows(rows, t('Other')).map((detail, index) => (
                    <Fragment key={index}>
                        {detail.tierHeading !== null && (
                            <tr className="tier-row">
                                <td colSpan={COLUMNS.length}>
                                    {detail.tierHeading}
                                </td>
                            </tr>
                        )}
                        <MedalDetailRow
                            detail={detail}
                            ranks={ranks}
                            locale={locale}
                        />
                    </Fragment>
                ))}
                {rows.length === 0 && (
                    <tr>
                        <td colSpan={COLUMNS.length}>{t('No data')}</td>
                    </tr>
                )}
            </tbody>
        </table>
    );
}
