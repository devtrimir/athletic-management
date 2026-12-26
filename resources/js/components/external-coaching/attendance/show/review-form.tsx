import { Form } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { review } from '@/actions/App/Http/Controllers/ExternalTrainingAttendanceController';
import { FormField } from '@/components/members/form/form-field';
import { OptionSelect } from '@/components/shared/achievements/option-select';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from '@/hooks/use-translation';
import type { AttendanceDetails } from './types';

const ACTION_LABELS: Record<string, string> = {
    accept: 'Accept',
    reject: 'Reject',
    correct: 'Correct status',
    manual_review: 'Mark for manual review',
    lock: 'Lock review',
};

/** The same rule as in ReviewExternalTrainingAttendanceRequest. */
function needsRemarks(action: string, attendance: AttendanceDetails): boolean {
    return (
        ['reject', 'manual_review'].includes(action) ||
        (action === 'accept' && attendance.geo_status !== 'valid')
    );
}

export type ReviewFormProps = {
    attendance: AttendanceDetails;
    /** What this user may do with the record. */
    reviewActions: string[];
    attendanceStatuses: string[];
    hasNext: boolean;
};

export function ReviewForm({
    attendance,
    reviewActions,
    attendanceStatuses,
    hasNext,
}: ReviewFormProps) {
    const { t } = useTranslation();
    const [action, setAction] = useState('');
    const [correctedStatus, setCorrectedStatus] = useState(
        currentStatus(attendance),
    );
    const [remarks, setRemarks] = useState(attendance.review_remarks ?? '');
    const remarksRequired = needsRemarks(action, attendance);

    function correctStatus(status: string): void {
        setCorrectedStatus(status);
        setAction('correct');
    }

    /**
     * Inertia keeps this page after a save, also when the next record is shown.
     * Without this, the choices for one athlete would be saved for the next.
     * When nothing is left to review, the list opens and there is no record.
     */
    function startNewReview(shownAttendance?: AttendanceDetails): void {
        if (!shownAttendance) {
            return;
        }

        setAction('');
        setCorrectedStatus(currentStatus(shownAttendance));
        setRemarks(shownAttendance.review_remarks ?? '');
    }

    return (
        <Form
            {...review.form(attendance.id)}
            onSuccess={(page) =>
                startNewReview(
                    page.props.attendance as AttendanceDetails | undefined,
                )
            }
            className="space-y-4"
        >
            {({ errors, processing }) => (
                <>
                    <input type="hidden" name="action" value={action} />
                    <input
                        type="hidden"
                        name="attendance_status"
                        value={correctedStatus}
                    />

                    <FormField
                        label={t('Action')}
                        htmlFor="action"
                        error={errors.action}
                    >
                        <OptionSelect
                            id="action"
                            value={action}
                            options={reviewActions.map((value) => ({
                                value,
                                label: ACTION_LABELS[value] ?? value,
                            }))}
                            placeholder={t('Select action')}
                            required
                            onChange={setAction}
                        />
                    </FormField>

                    {reviewActions.includes('correct') && (
                        <FormField
                            label={t('Corrected status')}
                            htmlFor="attendance_status"
                            error={errors.attendance_status}
                        >
                            <OptionSelect
                                id="attendance_status"
                                value={correctedStatus}
                                options={attendanceStatuses.map((value) => ({
                                    value,
                                    label: value,
                                }))}
                                onChange={correctStatus}
                            />
                            <p className="text-xs text-muted-foreground">
                                {t(
                                    'Changing this value will save the review as Correct status.',
                                )}
                            </p>
                        </FormField>
                    )}

                    <FormField
                        label={t('Review remarks')}
                        htmlFor="review_remarks"
                        required={remarksRequired}
                        error={errors.review_remarks}
                    >
                        <Textarea
                            id="review_remarks"
                            name="review_remarks"
                            rows={3}
                            required={remarksRequired}
                            value={remarks}
                            onChange={(event) => setRemarks(event.target.value)}
                        />
                    </FormField>

                    <SaveButtons hasNext={hasNext} processing={processing} />
                </>
            )}
        </Form>
    );
}

function currentStatus(attendance: AttendanceDetails): string {
    return (
        attendance.corrected_attendance_status ?? attendance.attendance_status
    );
}

function SaveButtons({
    hasNext,
    processing,
}: {
    hasNext: boolean;
    processing: boolean;
}) {
    const { t } = useTranslation();

    if (!hasNext) {
        return (
            <Button type="submit" disabled={processing} className="w-full">
                {t('Save review')}
            </Button>
        );
    }

    return (
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
            <Button
                type="submit"
                variant="outline"
                disabled={processing}
                className="w-full"
            >
                {t('Save review')}
            </Button>
            {/* The browser sends the name and value of the button that was pressed. */}
            <Button
                type="submit"
                name="next"
                value="1"
                disabled={processing}
                className="w-full"
            >
                {t('Save & next review')}
                <ArrowRight className="size-4" />
            </Button>
        </div>
    );
}
