import { usePage } from '@inertiajs/react';
import { evidenceSelectionKey } from '@/components/members/show/promotions/evidence';
import { PrintCells } from '@/components/print/profile/print-table';
import type { PrintColumn } from '@/components/print/profile/print-table';
import { useTranslation } from '@/hooks/use-translation';
import { formatDateRange } from '@/lib/dates';
import { printValue } from '@/lib/print-values';
import { genderClassLabel, tierLabel } from './helpers';
import type { PrintEvidence } from './types';

type Translate = (key: string) => string;

const HEAD = 'border p-1.5';
const NARROW_HEAD = 'border p-1.5 whitespace-nowrap';
const CELL = 'border p-1.5 align-top';
const NARROW_CELL = 'border p-1.5 align-top whitespace-nowrap';

function resultLabel({ achievement }: PrintEvidence, t: Translate) {
    if (achievement?.medal_type) {
        return printValue(achievement.medal_type, t);
    }

    return achievement?.position != null
        ? `${t('Position')}: ${achievement.position}`
        : null;
}

function eventTypeLabel({ event }: PrintEvidence, t: Translate): string {
    if (!event?.event_type) {
        return '—';
    }

    return t(event.event_type === 'team' ? 'Team' : 'Individual');
}

function evidenceColumns(
    t: Translate,
    locale: string,
): PrintColumn<PrintEvidence>[] {
    return [
        {
            label: 'S.No.',
            value: (_row, index) => index + 1,
            headClassName: `w-12 ${NARROW_HEAD}`,
            cellClassName: 'border p-1.5 text-center text-muted-foreground',
        },
        {
            label: 'Session',
            value: (row) => row.session?.name,
            headClassName: `w-16 ${NARROW_HEAD}`,
            cellClassName: NARROW_CELL,
        },
        {
            label: 'Tournament',
            value: (row) => row.tournament?.name ?? row.summary,
            headClassName: HEAD,
            cellClassName: CELL,
        },
        {
            label: 'Event',
            value: (row) => row.event?.name,
            headClassName: HEAD,
            cellClassName: CELL,
        },
        {
            label: 'Event type',
            value: (row) => eventTypeLabel(row, t),
            headClassName: `w-16 ${NARROW_HEAD}`,
            cellClassName: NARROW_CELL,
        },
        {
            label: 'Level',
            value: (row) => tierLabel(row.tournament, locale, t),
            headClassName: `w-20 ${NARROW_HEAD}`,
            cellClassName: NARROW_CELL,
        },
        {
            label: 'Event date',
            value: ({ tournament }) =>
                formatDateRange(tournament?.date_from, tournament?.date_to),
            headClassName: `w-24 ${NARROW_HEAD}`,
            cellClassName: NARROW_CELL,
        },
        {
            label: 'Gender',
            value: (row) => genderClassLabel(row.event?.gender_class, t),
            headClassName: `w-14 ${NARROW_HEAD}`,
            cellClassName: NARROW_CELL,
        },
        {
            label: 'Result',
            value: (row) => resultLabel(row, t),
            headClassName: NARROW_HEAD,
            cellClassName:
                'border p-1.5 align-top font-medium whitespace-nowrap',
        },
        {
            label: 'Venue',
            value: (row) => row.tournament?.venue,
            headClassName: HEAD,
            cellClassName: CELL,
        },
    ];
}

/** Results cited for a promotion or reward, one row per event. */
export function EvidenceTable({ evidences }: { evidences: PrintEvidence[] }) {
    const { t } = useTranslation();
    const { locale } = usePage().props;
    const columns = evidenceColumns(t, locale);
    const evidenceByEvent = new Map(
        evidences.map((evidence) => [evidenceSelectionKey(evidence), evidence]),
    );

    return (
        <table className="w-full border-collapse text-xs print:text-[9px]">
            <thead className="bg-muted/40 text-left text-[10px] tracking-wide text-muted-foreground uppercase print:text-[8px]">
                <tr>
                    {columns.map((column) => (
                        <th key={column.label} className={column.headClassName}>
                            {t(column.label)}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {Array.from(evidenceByEvent, ([key, evidence], index) => (
                    <tr key={key}>
                        <PrintCells
                            columns={columns}
                            row={evidence}
                            index={index}
                        />
                    </tr>
                ))}
            </tbody>
        </table>
    );
}
