import type { PrintColumn } from '@/components/print/columns-print';
import { formatDate } from '@/lib/dates';
import { attendanceModeLabel } from '@/lib/external-coaching';
import { translateValue } from '@/lib/translate-value';
import type { PrintedAssignment } from './types';

export const PRINT_COLUMNS: PrintColumn<PrintedAssignment>[] = [
    {
        key: 'member',
        weight: 2.4,
        label: 'Member',
        cell: (assignment) => (
            <>
                <strong>{assignment.member ?? '-'}</strong>
                {assignment.pno && (
                    <div className="muted">{assignment.pno}</div>
                )}
            </>
        ),
    },
    {
        key: 'coach',
        weight: 2,
        label: 'Coach',
        cell: (assignment) => assignment.external_coach ?? '-',
    },
    {
        key: 'venue',
        weight: 2.4,
        label: 'Venue',
        cell: (assignment) => assignment.venue ?? '-',
    },
    {
        key: 'sport',
        weight: 1.6,
        label: 'Sport',
        cell: (assignment) => assignment.sport ?? '-',
    },
    {
        key: 'start',
        weight: 1.1,
        label: 'Start',
        cell: (assignment) => formatDate(assignment.start_date, '-'),
    },
    {
        key: 'end',
        weight: 1.1,
        label: 'End',
        cell: (assignment) => formatDate(assignment.end_date, '-'),
    },
    {
        key: 'mode',
        weight: 1.2,
        label: 'Attendance mode',
        optional: true,
        cell: (assignment, t) =>
            attendanceModeLabel(assignment.attendance_mode, t),
    },
    {
        key: 'status',
        weight: 1,
        label: 'Status',
        cell: (assignment, t) => translateValue(assignment.status, t),
    },
];
