/** Values of the training days, in the order they are shown. */
export const WEEKDAYS = [
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
    'sunday',
];

/** The days are stored in the order they were ticked; this puts them in the order of the week. */
export function sortedTrainingDays(
    days: string[] | null | undefined,
): string[] {
    return WEEKDAYS.filter((day) => days?.includes(day));
}

/** "120 m", or a dash when the location is not known. */
export function metersLabel(value: string | number | null): string {
    return value === null ? '-' : `${value} m`;
}

const ATTENDANCE_MODE_HINTS: Record<string, string> = {
    single_mark: 'The coach marks attendance once per training day.',
    check_in_check_out:
        'The coach records check-in and check-out; the session duration is calculated.',
};

/** "pending_approval" -> "Pending approval". */
export function humanize(value: string): string {
    const text = value.replaceAll('_', ' ');

    return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Translates a raw value key ("pending_approval", "monday", "single_mark")
 * through the language files. Without an entry for the key, the readable
 * text ("Pending approval") is translated instead.
 */
export function translateValue(
    value: string | null | undefined,
    t: (key: string) => string,
): string {
    if (!value) {
        return '-';
    }

    const translated = t(value);

    return translated !== value ? translated : t(humanize(value));
}

export const attendanceModeLabel = translateValue;

export function attendanceModeHint(
    mode: string | null | undefined,
    t: (key: string) => string,
): string {
    return mode && ATTENDANCE_MODE_HINTS[mode]
        ? t(ATTENDANCE_MODE_HINTS[mode])
        : '';
}

export function attendanceStatusBadgeClass(status: string): string {
    switch (status) {
        case 'present':
            return 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-700/70 dark:bg-emerald-900/20 dark:text-emerald-200';
        case 'late':
            return 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700/70 dark:bg-amber-900/20 dark:text-amber-200';
        case 'absent':
            return 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-700/70 dark:bg-rose-900/20 dark:text-rose-200';
        case 'excused':
            return 'border-sky-300 bg-sky-50 text-sky-900 dark:border-sky-700/70 dark:bg-sky-900/20 dark:text-sky-200';
        case 'not_marked':
            return 'border-slate-300 bg-slate-50 text-slate-900 dark:border-slate-700/70 dark:bg-slate-900/20 dark:text-slate-200';
        default:
            return 'border-muted bg-muted text-muted-foreground';
    }
}

/** Reason the server gives to records it created itself, because the coach sent none. */
const AUTO_MARKED_REASON = 'coach_not_submitted_attendance';

export function isAutoMarked(attendance: {
    flag_reason: string | null;
}): boolean {
    return attendance.flag_reason === AUTO_MARKED_REASON;
}

/** The remark of the server as it is, except for records it created itself. */
export function flagReasonLabel(
    flagReason: string | null,
    t: (key: string) => string,
): string | null {
    return isAutoMarked({ flag_reason: flagReason })
        ? t('Coach did not submit attendance for the day')
        : flagReason;
}

const ATTENDANCE_REVIEW_LABELS: Record<string, string> = {
    pending: 'Pending review',
    accepted: 'Accepted',
    rejected: 'Rejected',
    corrected: 'Corrected',
    locked: 'Locked',
};

export function attendanceReviewLabel(
    reviewStatus: string,
    t: (key: string) => string,
): string {
    return t(ATTENDANCE_REVIEW_LABELS[reviewStatus] ?? reviewStatus);
}

/** Covers attendance reviews and performance update reviews. */
export function reviewStatusBadgeClass(reviewStatus: string): string {
    switch (reviewStatus) {
        case 'pending':
            return 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700/70 dark:bg-amber-900/20 dark:text-amber-200';
        case 'accepted':
            return 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-700/70 dark:bg-emerald-900/20 dark:text-emerald-200';
        case 'rejected':
            return 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-700/70 dark:bg-rose-900/20 dark:text-rose-200';
        case 'corrected':
            return 'border-sky-300 bg-sky-50 text-sky-900 dark:border-sky-700/70 dark:bg-sky-900/20 dark:text-sky-200';
        case 'needs_correction':
            return 'border-blue-300 bg-blue-50 text-blue-900 dark:border-blue-700/70 dark:bg-blue-900/20 dark:text-blue-200';
        case 'locked':
            return 'border-slate-300 bg-slate-50 text-slate-900 dark:border-slate-700/70 dark:bg-slate-900/20 dark:text-slate-200';
        default:
            return 'border-muted bg-muted text-muted-foreground';
    }
}

export function performanceLevelBadgeClass(level: string): string {
    switch (level) {
        case 'excellent':
            return 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-700/70 dark:bg-emerald-900/20 dark:text-emerald-200';
        case 'improving':
            return 'border-sky-300 bg-sky-50 text-sky-900 dark:border-sky-700/70 dark:bg-sky-900/20 dark:text-sky-200';
        case 'stable':
            return 'border-slate-300 bg-slate-50 text-slate-900 dark:border-slate-700/70 dark:bg-slate-900/20 dark:text-slate-200';
        case 'needs_attention':
            return 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-700/70 dark:bg-rose-900/20 dark:text-rose-200';
        default:
            return 'border-muted bg-muted text-muted-foreground';
    }
}

export function performanceScoreBadgeClass(score: number | null): string {
    if (score === null) {
        return 'border-muted bg-muted text-muted-foreground';
    }

    if (score >= 9) {
        return 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-700/70 dark:bg-emerald-900/20 dark:text-emerald-200';
    }

    if (score >= 7) {
        return 'border-blue-300 bg-blue-50 text-blue-900 dark:border-blue-700/70 dark:bg-blue-900/20 dark:text-blue-200';
    }

    if (score >= 5) {
        return 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700/70 dark:bg-amber-900/20 dark:text-amber-200';
    }

    return 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-700/70 dark:bg-rose-900/20 dark:text-rose-200';
}

/** Status of the athlete, not of the training; the ones not listed stay grey. */
export function athleteStatusBadgeClass(status: string): string {
    switch (status) {
        case 'ACTIVE':
            return 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-700/70 dark:bg-emerald-900/20 dark:text-emerald-200';
        case 'INACTIVE':
        case 'DISMISSED':
            return 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-700/70 dark:bg-rose-900/20 dark:text-rose-200';
        default:
            return 'border-muted bg-muted text-muted-foreground';
    }
}
