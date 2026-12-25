import { rowSpans } from '@/components/data-table/row-spans';
import type { RowSpan } from '@/components/data-table/row-spans';
import type { ListedAttendance } from './types';

export type AttendanceSpans = {
    source: RowSpan;
    member: RowSpan;
    coach: RowSpan;
    venue: RowSpan;
    sport: RowSpan;
    attendance: RowSpan;
    geoStatus: RowSpan;
    review: RowSpan;
};

/** Reason the server gives to records it created itself, because the coach sent none. */
const AUTO_MARKED_REASON = 'coach_not_submitted_attendance';

export function isAutoMarked(attendance: ListedAttendance): boolean {
    return attendance.flag_reason === AUTO_MARKED_REASON;
}

/** For each row, how many rows its cells cover. Each column is merged on its own. */
export function attendanceSpans(rows: ListedAttendance[]): AttendanceSpans[] {
    const spansOf = (key: (row: ListedAttendance) => string) =>
        rowSpans(rows.map(key));

    const source = spansOf((row) => String(isAutoMarked(row)));
    const member = spansOf((row) => String(row.member.id));
    const coach = spansOf((row) => String(row.external_coach.id));
    const venue = spansOf((row) => row.training_venue.name);
    const sport = spansOf((row) => row.assignment?.sport?.name ?? '');
    const attendance = spansOf((row) => row.attendance_status);
    const geoStatus = spansOf((row) => row.geo_status);
    const review = spansOf((row) => row.review_status);

    return rows.map((_, index) => ({
        source: source[index],
        member: member[index],
        coach: coach[index],
        venue: venue[index],
        sport: sport[index],
        attendance: attendance[index],
        geoStatus: geoStatus[index],
        review: review[index],
    }));
}
