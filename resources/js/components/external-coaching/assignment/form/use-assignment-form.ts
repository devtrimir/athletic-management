import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import ExternalCoachingAssignmentController from '@/actions/App/Http/Controllers/ExternalCoachingAssignmentController';
import type { MemberOption } from '@/components/member-picker';
import { useTranslation } from '@/hooks/use-translation';
import { scheduleProblems } from './schedule-problems';
import type { AssignmentFormData, EditableAssignment } from './types';

/** Connects the save button of the FormActionBar to the form. */
export const ASSIGNMENT_FORM_ID = 'external-coaching-assignment-form';

function idValue(id: number | undefined): string {
    return String(id ?? '');
}

/** The server sends "17:30:00" but accepts only "17:30". */
function timeValue(time: string | null | undefined): string {
    return time?.slice(0, 5) ?? '';
}

function formValues(assignment?: EditableAssignment): AssignmentFormData {
    return {
        member_id: idValue(assignment?.member_id),
        external_coach_id: idValue(assignment?.external_coach_id),
        training_venue_id: idValue(assignment?.training_venue_id),
        sport_id: idValue(assignment?.sport_id),
        start_date: assignment?.start_date ?? '',
        end_date: assignment?.end_date ?? '',
        training_days: assignment?.training_days ?? [],
        training_start_time: timeValue(assignment?.training_start_time),
        training_end_time: timeValue(assignment?.training_end_time),
        attendance_mode: assignment?.attendance_mode ?? 'single_mark',
        permission_reference_number:
            assignment?.permission_reference_number ?? '',
        permission_document: null,
        remove_permission_document: false,
        status: assignment?.status ?? 'draft',
        // The form shows each of these two only for its own status, but always sends both.
        cancellation_reason: assignment?.cancellation_reason ?? '',
        completion_remarks: assignment?.completion_remarks ?? '',
        coach_history_access: assignment?.coach_history_access ?? false,
        remarks: assignment?.remarks ?? '',
    };
}

/** Values and saving of the assignment form. Without an assignment it adds a new one. */
export function useAssignmentForm(assignment?: EditableAssignment) {
    const { t } = useTranslation();
    const form = useForm<AssignmentFormData>(formValues(assignment));
    const [member, setMember] = useState<MemberOption | null>(
        assignment?.member ?? null,
    );

    function setField<Field extends keyof AssignmentFormData>(
        field: Field,
        value: AssignmentFormData[Field],
    ): void {
        form.setData((data) => ({ ...data, [field]: value }));
        form.clearErrors(field);
    }

    function chooseMember(chosen: MemberOption | null): void {
        setMember(chosen);
        setField('member_id', idValue(chosen?.id));
    }

    function submit(event: FormEvent): void {
        event.preventDefault();

        form.clearErrors(
            'start_date',
            'end_date',
            'training_start_time',
            'training_end_time',
        );

        const problems = scheduleProblems(form.data, t);

        if (Object.keys(problems).length > 0) {
            form.setError(problems);

            return;
        }

        // Form data leaves out an empty list, and the server would keep the old days.
        form.transform((data) => ({
            ...data,
            training_days:
                data.training_days.length > 0 ? data.training_days : null,
        }));

        if (assignment) {
            form.put(
                ExternalCoachingAssignmentController.update.url(assignment.id),
                { forceFormData: true },
            );

            return;
        }

        form.post(ExternalCoachingAssignmentController.store.url(), {
            forceFormData: true,
        });
    }

    return { ...form, member, chooseMember, setField, submit };
}

export type AssignmentFormState = ReturnType<typeof useAssignmentForm>;
