import type { ReactNode } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate, formatTimeRange } from '@/lib/dates';
import {
    attendanceModeHint,
    attendanceModeLabel,
    sortedTrainingDays,
} from '@/lib/external-coaching';
import { translateValue } from '@/lib/translate-value';
import type { ListedAssignment } from './types';

/** All details of one assignment, for the quick view. */
export function AssignmentDetails({
    assignment,
}: {
    assignment: ListedAssignment;
}) {
    const { t } = useTranslation();
    const notSet = t('Not set');
    const coach = assignment.external_coach;
    const days = sortedTrainingDays(assignment.training_days).map((day) =>
        translateValue(day, t),
    );
    const remarks = [
        assignment.remarks,
        assignment.cancellation_reason,
        assignment.completion_remarks,
    ]
        .filter(Boolean)
        .join(' · ');

    return (
        <dl className="grid gap-4 sm:grid-cols-2">
            <Field label={t('Coach')} note={coach?.phone}>
                {coach?.name ?? notSet}
            </Field>
            <Field label={t('Sport')}>{assignment.sport?.name ?? notSet}</Field>
            <Field label={t('Venue')}>
                {assignment.training_venue?.name ?? notSet}
            </Field>
            <Field label={t('Period')}>
                {`${formatDate(assignment.start_date)} - ${formatDate(assignment.end_date)}`}
            </Field>
            <Field label={t('Training days')}>
                {days.join(', ') || notSet}
            </Field>
            <Field label={t('Training time')}>
                {formatTimeRange(
                    assignment.training_start_time,
                    assignment.training_end_time,
                    ' - ',
                    notSet,
                )}
            </Field>
            <Field
                label={t('Attendance mode')}
                note={attendanceModeHint(assignment.attendance_mode, t)}
            >
                {attendanceModeLabel(assignment.attendance_mode, t)}
            </Field>
            <Field label={t('Coach history after training ends')}>
                {assignment.coach_history_access
                    ? t('Allowed (read-only)')
                    : t('Not allowed')}
            </Field>
            <Field label={t('Permission reference')}>
                {assignment.permission_reference_number ?? notSet}
            </Field>
            {remarks && (
                <div className="sm:col-span-2">
                    <Field label={t('Remarks')}>{remarks}</Field>
                </div>
            )}
        </dl>
    );
}

function Field({
    label,
    note,
    children,
}: {
    label: string;
    /** Small text below the value. */
    note?: string | null;
    children: ReactNode;
}) {
    return (
        <div className="min-w-0">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 text-sm font-medium break-words">
                {children}
                {note && (
                    <span className="block text-xs font-normal text-muted-foreground">
                        {note}
                    </span>
                )}
            </dd>
        </div>
    );
}
