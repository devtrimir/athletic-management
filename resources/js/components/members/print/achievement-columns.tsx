import type { EventRecord } from '@/components/events/show/types';
import type { PrintColumn } from '@/components/print/profile/print-table';
import { formatDateRange } from '@/lib/dates';
import { hasPrintableValue, printValue } from '@/lib/print-values';
import { genderClassLabel } from './helpers';
import type { PrintAchievement } from './types';

type Translate = (key: string) => string;

const WRAPPING_CELL =
    'p-3 align-top text-xs leading-4 break-words text-foreground print:p-2 print:text-[9px]';
const SINGLE_LINE_CELL =
    'p-3 align-top text-xs leading-4 whitespace-nowrap text-foreground print:p-2 print:text-[9px]';

function resultLabel(row: PrintAchievement, t: Translate) {
    if (row.medal_type) {
        return printValue(row.medal_type, t);
    }

    const position = row.position ?? row.participation_position;

    return position ? `${t('Position')}: ${position}` : null;
}

function MeritRecord({ record, t }: { record: EventRecord; t: Translate }) {
    const isFirst = record.previous_record === null;

    return (
        <>
            <div className="font-semibold">
                {isFirst ? t('First record') : t('Record broken')}
            </div>
            <div>
                {!isFirst && (
                    <span className="whitespace-nowrap">
                        {record.previous_record} →{' '}
                    </span>
                )}
                <span className="whitespace-nowrap">{record.new_record}</span>
            </div>
            {record.previous_holder_name && (
                <div className="text-muted-foreground">
                    {t('Old')}: {record.previous_holder_name}
                </div>
            )}
        </>
    );
}

function CompetitionCell({
    row,
    remarksLabel,
}: {
    row: PrintAchievement;
    remarksLabel: string;
}) {
    return (
        <>
            <div className="leading-5 font-medium break-words text-foreground print:leading-4">
                {row.tournament.name}
            </div>
            {hasPrintableValue(row.remarks) && (
                <div className="mt-1 text-xs leading-4 break-words text-muted-foreground print:text-[9px]">
                    {remarksLabel}: {row.remarks}
                </div>
            )}
        </>
    );
}

export function achievementColumns(
    t: Translate,
): PrintColumn<PrintAchievement>[] {
    return [
        {
            label: 'S.No.',
            value: (_row, index) => index + 1,
            headClassName: 'w-10 p-2 align-top',
            cellClassName:
                'p-3 text-center text-xs font-medium text-muted-foreground print:p-2',
        },
        {
            label: 'Competition',
            value: (row) => (
                <CompetitionCell row={row} remarksLabel={t('Remarks')} />
            ),
            headClassName: 'w-[20%] p-2 align-top',
            cellClassName: 'p-3 align-top print:p-2',
        },
        {
            label: 'Session',
            value: (row) => row.session.name,
            headClassName: 'w-[7%] p-2 align-top',
            cellClassName: SINGLE_LINE_CELL,
        },
        {
            label: 'Event',
            value: (row) => row.event.name,
            headClassName: 'w-[9%] p-2 align-top',
            cellClassName: WRAPPING_CELL,
        },
        {
            label: 'Event type',
            value: (row) =>
                t(row.event.event_type === 'team' ? 'Team' : 'Individual'),
            headClassName: 'w-[9%] p-2 align-top whitespace-nowrap',
            cellClassName: SINGLE_LINE_CELL,
        },
        {
            label: 'Gender',
            value: (row) => genderClassLabel(row.event.gender_class, t) ?? '—',
            headClassName: 'w-[8%] p-2 align-top whitespace-nowrap',
            cellClassName: SINGLE_LINE_CELL,
        },
        {
            label: 'Event date',
            value: ({ tournament }) =>
                formatDateRange(tournament.date_from, tournament.date_to),
            headClassName: 'w-[12%] p-2 align-top whitespace-nowrap',
            cellClassName: SINGLE_LINE_CELL,
        },
        {
            label: 'Venue',
            value: (row) => row.tournament.venue ?? '—',
            headClassName: 'w-[12%] p-2 align-top',
            cellClassName: WRAPPING_CELL,
        },
        {
            label: 'Result',
            value: (row) => {
                const result = resultLabel(row, t);

                return (
                    result && (
                        <div className="text-xs leading-4 font-semibold text-foreground print:text-[9px]">
                            {result}
                        </div>
                    )
                );
            },
            headClassName: 'w-[7%] p-2 align-top',
            cellClassName: 'p-3 align-top print:p-2',
        },
        {
            label: 'Merit record',
            value: (row) =>
                row.event_record && (
                    <MeritRecord record={row.event_record} t={t} />
                ),
            hideWhenEmpty: true,
            headClassName: 'w-[13%] p-2 align-top',
            cellClassName: WRAPPING_CELL,
        },
    ];
}
