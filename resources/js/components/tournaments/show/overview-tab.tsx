import type { ReactNode } from 'react';
import {
    SerialCell,
    SerialHead,
} from '@/components/data-table/table-primitives';
import Heading from '@/components/heading';
import { useTranslation } from '@/hooks/use-translation';
import { TournamentDetailsTable } from './tournament-details-table';
import type { EventSummary, SportSummary, Tournament } from './types';

const headCellClass =
    'px-2.5 py-2 text-left text-[11px] font-medium tracking-wide text-muted-foreground uppercase';

export function TournamentOverviewTab({
    tournament,
    summary: { sports, medal_counts: medalCounts },
}: {
    tournament: Tournament;
    summary: EventSummary;
}) {
    const { t } = useTranslation();

    return (
        <section className="space-y-3">
            <div>
                <Heading variant="small" title={t('Overview')} />
                <p className="mt-1 text-xs text-muted-foreground">
                    {t(
                        'Plain summary with facts, counts, medal split, and sport activity.',
                    )}
                </p>
            </div>
            <OverviewCard title={t('Tournament details')}>
                <TournamentDetailsTable tournament={tournament} />
            </OverviewCard>
            <OverviewCard title={t('Core counts')}>
                <CountsTable
                    counts={[
                        [t('Events'), tournament.events_count],
                        [t('Participants'), tournament.participants_count],
                        [t('Teams'), tournament.teams_count],
                        [t('Medals'), tournament.medals_count],
                    ]}
                />
            </OverviewCard>
            <OverviewCard title={t('Medal positions')}>
                <CountsTable
                    counts={[
                        [t('Gold'), medalCounts.GOLD],
                        [t('Silver'), medalCounts.SILVER],
                        [t('Bronze'), medalCounts.BRONZE],
                        [t('Merit'), medalCounts.MERIT],
                    ]}
                />
            </OverviewCard>
            <OverviewCard title={t('Players by sport')}>
                <SportsTable sports={sports} />
            </OverviewCard>
        </section>
    );
}

function OverviewCard({
    title,
    children,
}: {
    title: string;
    children: ReactNode;
}) {
    return (
        <div className="overflow-hidden rounded-lg border">
            <div className="border-b bg-muted/15 px-3 py-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {title}
            </div>
            <div className="overflow-x-auto">{children}</div>
        </div>
    );
}

function CountsTable({ counts }: { counts: [label: string, count: number][] }) {
    return (
        <table className="min-w-full table-fixed text-sm">
            <thead className="bg-muted/20">
                <tr>
                    {counts.map(([label]) => (
                        <th key={label} className={headCellClass}>
                            {label}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody>
                <tr className="border-t">
                    {counts.map(([label, count]) => (
                        <td
                            key={label}
                            className="px-2.5 py-2 text-base font-semibold tabular-nums"
                        >
                            {count}
                        </td>
                    ))}
                </tr>
            </tbody>
        </table>
    );
}

/** Sports with the most participants come first. */
function SportsTable({ sports }: { sports: SportSummary[] }) {
    const { t } = useTranslation();
    const sortedSports = [...sports].sort(
        (left, right) =>
            right.participants_count - left.participants_count ||
            right.events_count - left.events_count ||
            left.name.localeCompare(right.name),
    );

    return (
        <table className="min-w-full text-sm">
            <thead className="bg-muted/20">
                <tr>
                    <SerialHead />
                    <th className={headCellClass}>{t('Sport')}</th>
                    <th className={headCellClass}>{t('Participants')}</th>
                    <th className={headCellClass}>{t('Events')}</th>
                </tr>
            </thead>
            <tbody className="divide-y">
                {sortedSports.length === 0 && (
                    <tr>
                        <td
                            colSpan={4}
                            className="px-2.5 py-3 text-sm text-muted-foreground"
                        >
                            {t('No events yet.')}
                        </td>
                    </tr>
                )}
                {sortedSports.map((sport, index) => (
                    <tr key={sport.id}>
                        <SerialCell number={index + 1} />
                        <td className="px-2.5 py-2 font-medium">
                            {sport.name}
                        </td>
                        <td className="px-2.5 py-2 tabular-nums">
                            {sport.participants_count}
                        </td>
                        <td className="px-2.5 py-2 tabular-nums">
                            {sport.events_count}
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}
