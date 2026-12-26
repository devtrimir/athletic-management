import { statusLabel } from '@/components/members/show/helpers';
import { formatDate } from '@/lib/dates';
import { attendanceModeLabel, translateValue } from '@/lib/external-coaching';
import type { CoachAssignment } from './types';

type Translate = (key: string) => string;

export type DetailRow = { key: string; label: string; value: string };

export type AssignmentDescription = {
    id: number;
    memberId: number | undefined;
    isActiveNow: boolean;
    player: DetailRow[];
    training: DetailRow[];
    status: DetailRow[];
    timeline: DetailRow[];
};

/** Headings of the table, the CSV file and the print, in the order of their columns. */
export const COLUMN_LABELS = [
    'S.No.',
    'Player',
    'Assignment details',
    'Assignment status',
    'Status timeline',
];

/** The texts of one assignment, shared by the table, the CSV file and the print. */
export function describeAssignment(
    assignment: CoachAssignment,
    activeMemberIds: number[],
    t: Translate,
): AssignmentDescription {
    const { member } = assignment;
    const isActiveNow = member ? activeMemberIds.includes(member.id) : false;

    return {
        id: assignment.id,
        memberId: member?.id,
        isActiveNow,
        player: playerRows(member, t),
        training: trainingRows(assignment, t),
        status: statusRows(assignment, isActiveNow, t),
        timeline: timelineRows(assignment, t),
    };
}

function playerRows(member: CoachAssignment['member'], t: Translate) {
    return [
        { key: 'name', label: t('Player'), value: member?.full_name ?? '-' },
        { key: 'rank', label: t('Rank'), value: member?.rank ?? '-' },
        { key: 'pno', label: t('PNO'), value: member?.pno ?? '-' },
        { key: 'phone', label: t('Phone'), value: member?.mobile ?? '-' },
    ];
}

function trainingRows(assignment: CoachAssignment, t: Translate) {
    const start = formatDate(assignment.start_date, '-');
    const end = formatDate(assignment.end_date, '-');

    return [
        {
            key: 'sport',
            label: t('Sport'),
            value: assignment.sport?.name ?? '-',
        },
        {
            key: 'venue',
            label: t('Venue'),
            value: assignment.training_venue?.name ?? '-',
        },
        {
            key: 'attendance',
            label: t('Attendance'),
            value: attendanceModeLabel(assignment.attendance_mode, t),
        },
        { key: 'period', label: t('Period'), value: `${start} - ${end}` },
    ];
}

function statusRows(
    assignment: CoachAssignment,
    isActiveNow: boolean,
    t: Translate,
) {
    return [
        {
            key: 'assignment',
            label: t('Assignment status'),
            value: translateValue(assignment.status, t),
        },
        {
            key: 'player',
            label: t('Player status'),
            value: statusLabel(assignment.member?.current_status, t) || '-',
        },
        {
            key: 'active-now',
            label: t('Active now'),
            value: isActiveNow ? t('Yes') : t('No'),
        },
    ];
}

/** The first two rows are always there, the others only when they have a value. */
function timelineRows(assignment: CoachAssignment, t: Translate) {
    const rows = [
        {
            key: 'created',
            label: t('Created'),
            value: formatDate(assignment.created_at, '-'),
        },
        {
            key: 'updated',
            label: t('Last update'),
            value: formatDate(assignment.updated_at, '-'),
        },
        {
            key: 'approved',
            label: t('Approved'),
            value: formatDate(assignment.approved_at, ''),
        },
        {
            key: 'cancellation',
            label: t('Cancellation reason'),
            value: assignment.cancellation_reason ?? '',
        },
        {
            key: 'completion',
            label: t('Completion remarks'),
            value: assignment.completion_remarks ?? '',
        },
        {
            key: 'remarks',
            label: t('Remarks'),
            value: assignment.remarks ?? '',
        },
    ];

    return rows.filter((row) => row.value !== '');
}
