import { PrintSection } from '@/components/print/profile/print-section';
import { PrintTable } from '@/components/print/profile/print-table';
import type { PrintColumn } from '@/components/print/profile/print-table';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { hasPrintableValue, printValue } from '@/lib/print-values';
import type { InchargeAchievement } from '../show/achievements/types';
import { serialColumn } from './serial-column';

type Translate = (key: string) => string;

function joinFilled(values: (string | number | null | undefined)[]): string {
    return values.filter(hasPrintableValue).join(' · ');
}

/** Older records have the sport as text only. */
function sportAndEvent(row: InchargeAchievement, t: Translate): string {
    return joinFilled([
        row.sport?.name ?? printValue(row.sport_discipline, t),
        row.event,
        row.discipline,
    ]);
}

function eventTypeLabel(row: InchargeAchievement, t: Translate): string | null {
    if (!row.event_type) {
        return null;
    }

    return row.event_type === 'team' ? t('Team') : t('Individual');
}

function resultLabel(row: InchargeAchievement, t: Translate): string {
    return joinFilled([
        eventTypeLabel(row, t),
        printValue(row.medal_type, t),
        row.position && `${t('Position')}: ${row.position}`,
    ]);
}

function achievementColumns(t: Translate): PrintColumn<InchargeAchievement>[] {
    return [
        serialColumn(),
        {
            label: 'Title',
            value: (row) => (
                <>
                    <div className="font-medium">{row.title}</div>
                    {row.competition_details && (
                        <div className="text-muted-foreground">
                            {row.competition_details}
                        </div>
                    )}
                </>
            ),
        },
        {
            label: 'Level',
            value: (row) => printValue(row.level, t),
            hideWhenEmpty: true,
        },
        {
            label: 'Date',
            value: (row) => formatDate(row.event_date ?? row.achieved_on),
            hideWhenEmpty: true,
        },
        {
            label: 'Sport / Event',
            value: (row) => sportAndEvent(row, t),
            hideWhenEmpty: true,
        },
        {
            label: 'Result',
            value: (row) => resultLabel(row, t),
            hideWhenEmpty: true,
        },
        {
            label: 'Position',
            value: (row) => row.position,
            hideWhenEmpty: true,
        },
        { label: 'Venue', value: (row) => row.venue, hideWhenEmpty: true },
        { label: 'Remarks', value: (row) => row.remarks, hideWhenEmpty: true },
    ];
}

export function AchievementsSection({
    records,
}: {
    records: InchargeAchievement[];
}) {
    const { t } = useTranslation();

    return (
        <PrintSection title={t('Achievements')}>
            <PrintTable
                columns={achievementColumns(t)}
                rows={records}
                emptyText={t('No achievement records yet.')}
            />
        </PrintSection>
    );
}
