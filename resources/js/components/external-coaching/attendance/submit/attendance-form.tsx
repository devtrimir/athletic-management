import { Form } from '@inertiajs/react';
import { Save } from 'lucide-react';
import { useState } from 'react';
import { store } from '@/actions/App/Http/Controllers/ExternalCoach/ExternalTrainingAttendanceController';
import {
    FILE_RULES,
    fileProblem,
} from '@/components/shared/file-upload/file-rules';
import type { Progress } from '@/components/shared/file-upload/upload-progress';
import { FormField } from '@/components/shared/form-field';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from '@/hooks/use-translation';
import { TodayField } from '../../portal/today-field';
import { useToday } from '../../portal/use-today';
import { AthleteField } from './athlete-field';
import { LocationField } from './location-field';
import { PhotoField } from './photo-field';
import { StatusButtons } from './status-buttons';
import type { CoachAssignment } from './types';
import { useCurrentLocation } from './use-current-location';

/** Location and photo prove that the athlete was there, so only these need them. */
const STATUSES_WITH_PROOF = ['present', 'late'];

export type AttendanceFormProps = {
    assignments: CoachAssignment[];
    selectedAssignmentId: string | null;
    attendanceStatuses: string[];
};

export function AttendanceForm(props: AttendanceFormProps) {
    // Inertia keeps the page after a save; a new key empties all fields.
    const [fieldsKey, setFieldsKey] = useState(0);

    return (
        <Form
            {...store.form()}
            encType="multipart/form-data"
            onSuccess={() => setFieldsKey((key) => key + 1)}
            className="grid max-w-full min-w-0 gap-5 overflow-hidden rounded-lg border bg-card p-4 shadow-sm sm:p-5"
        >
            {({ errors, processing, progress }) => (
                <AttendanceFields
                    key={fieldsKey}
                    {...props}
                    errors={errors}
                    processing={processing}
                    progress={progress}
                />
            )}
        </Form>
    );
}

function AttendanceFields({
    assignments,
    selectedAssignmentId,
    attendanceStatuses,
    errors,
    processing,
    progress,
}: AttendanceFormProps & {
    errors: Record<string, string>;
    processing: boolean;
    progress: Progress;
}) {
    const { t } = useTranslation();
    const [assignmentId, setAssignmentId] = useState(
        selectedAssignmentId ?? '',
    );
    const [status, setStatus] = useState('present');
    const [photo, setPhoto] = useState<File | null>(null);
    const currentLocation = useCurrentLocation();

    const proofRequired = STATUSES_WITH_PROOF.includes(status);
    const hasProof =
        currentLocation.location !== null &&
        photo !== null &&
        fileProblem(photo, FILE_RULES.photo, t) === null;
    const today = useToday();
    // The server accepts one record per athlete and day.
    const sentTodayIds = assignments
        .filter(({ last_attendance_date }) => last_attendance_date === today)
        .map(({ id }) => String(id));
    const canSubmit =
        assignmentId !== '' &&
        !sentTodayIds.includes(assignmentId) &&
        (hasProof || !proofRequired);

    return (
        <>
            <AthleteField
                assignments={assignments}
                sentTodayIds={sentTodayIds}
                value={assignmentId}
                onChange={setAssignmentId}
                error={errors.external_coaching_assignment_id}
            />

            <input type="hidden" name="attendance_status" value={status} />
            <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
                <TodayField
                    name="attendance_date"
                    today={today}
                    error={errors.attendance_date}
                />
                <FormField
                    label={t('Status')}
                    htmlFor="attendance_status"
                    error={errors.attendance_status}
                >
                    <StatusButtons
                        id="attendance_status"
                        statuses={attendanceStatuses}
                        value={status}
                        onChange={setStatus}
                    />
                </FormField>
            </div>

            <div className="grid min-w-0 gap-4 lg:grid-cols-2">
                <LocationField
                    currentLocation={currentLocation}
                    required={proofRequired}
                    errors={errors}
                />
                <PhotoField
                    photo={photo}
                    onChange={setPhoto}
                    required={proofRequired}
                    progress={progress}
                    error={errors.submitted_photo}
                />
            </div>

            <FormField
                label={t('Remarks')}
                htmlFor="coach_remarks"
                error={errors.coach_remarks}
            >
                <Textarea id="coach_remarks" name="coach_remarks" rows={3} />
            </FormField>

            <div className="sticky bottom-0 flex border-t bg-card/95 py-3 backdrop-blur sm:static sm:justify-end sm:border-t sm:bg-transparent sm:pt-4 sm:backdrop-blur-none">
                <Button
                    type="submit"
                    disabled={processing || !canSubmit}
                    className="w-full min-w-0 whitespace-normal sm:w-auto"
                >
                    <Save className="size-4" />
                    {processing ? t('Submitting...') : t('Submit attendance')}
                </Button>
            </div>
        </>
    );
}
