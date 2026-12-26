import type { PrintColumn } from '@/components/print/columns-print';
import { formatDate, formatTime } from '@/lib/dates';
import {
    attendanceReviewLabel,
    flagReasonLabel,
} from '@/lib/external-coaching';
import { translateValue } from '@/lib/translate-value';
import { COLUMN_GROUPS } from '../list/export-columns';

/** A record with only the chosen columns, under the keys of COLUMN_GROUPS. */
export type PrintedAttendance = { id: number } & Record<
    string,
    string | number | null
>;

type FormatValue = (value: string, t: (key: string) => string) => string;

/** Share of the width for the columns that need more or less than the others. */
const WEIGHTS: Record<string, number> = {
    record_id: 0.8,
    date: 1.2,
    submitted_at: 1.2,
    member: 1.8,
    pno: 1.3,
    external_coach: 1.8,
    coach_email: 2,
    venue: 1.8,
    sport: 1.2,
    venue_snapshot: 2,
    attendance_status: 1.4,
    corrected_attendance_status: 1.4,
    review_status: 1.2,
    flag_reason: 2.5,
    coach_remarks: 2.5,
    review_remarks: 2.5,
};

const formatDay: FormatValue = (value) => formatDate(value, '-');
const formatClock: FormatValue = (value) => formatTime(value, '-');

/** Values that are codes or dates; all others are printed as they are. */
const FORMATS: Record<string, FormatValue> = {
    date: formatDay,
    assignment_start_date: formatDay,
    assignment_end_date: formatDay,
    training_start_time: formatClock,
    training_end_time: formatClock,
    attendance_status: translateValue,
    corrected_attendance_status: translateValue,
    assignment_status: translateValue,
    attendance_mode: translateValue,
    geo_status: translateValue,
    check_in_geo_status: translateValue,
    check_out_geo_status: translateValue,
    photo_source: translateValue,
    submitted_source: translateValue,
    review_status: attendanceReviewLabel,
    flag_reason: (value, t) => flagReasonLabel(value, t) ?? '-',
};

/** Long values without spaces, which would otherwise run into the next column. */
const BREAK_ANYWHERE = ['pno', 'coach_email', 'photo_file_name', 'ip_address'];

/** The columns chosen in the dialog of the list, in the order they were chosen. */
export function printColumns(keys: string[]): PrintColumn<PrintedAttendance>[] {
    const labels = new Map(
        COLUMN_GROUPS.flatMap((group) =>
            group.columns.map(({ key, label }) => [key, label]),
        ),
    );

    return keys.map((key) => ({
        key,
        label: labels.get(key) ?? key,
        weight: WEIGHTS[key],
        breakAny: BREAK_ANYWHERE.includes(key),
        cell: (attendance, t) => printedValue(key, attendance[key], t),
    }));
}

function printedValue(
    key: string,
    value: string | number | null,
    t: (key: string) => string,
): string {
    if (value === null || value === '') {
        return '-';
    }

    const format = FORMATS[key];

    return format ? format(String(value), t) : String(value);
}
