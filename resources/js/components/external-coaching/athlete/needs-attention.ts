import type { AthleteAttendance, AthletePerformanceUpdate } from './types';

const OBJECTIONS = ['rejected', 'needs_correction'];

export function attendanceNeedsAttention(
    attendance: AthleteAttendance,
): boolean {
    return (
        attendance.geo_status !== 'valid' ||
        OBJECTIONS.includes(attendance.review_status)
    );
}

export function updateNeedsAttention(
    update: AthletePerformanceUpdate,
): boolean {
    return (
        update.performance_level === 'needs_attention' ||
        OBJECTIONS.includes(update.review_status)
    );
}
