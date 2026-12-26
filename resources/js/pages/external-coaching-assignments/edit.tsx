import { Head } from '@inertiajs/react';
import { AssignmentForm } from '@/components/external-coaching/assignment/form/assignment-form';
import type {
    AssignmentFormOptions,
    EditableAssignment,
} from '@/components/external-coaching/assignment/form/types';
import { useTranslation } from '@/hooks/use-translation';

export default function ExternalCoachingAssignmentsEdit({
    assignment,
    ...options
}: AssignmentFormOptions & { assignment: EditableAssignment }) {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('Edit external coaching assignment')} />
            <AssignmentForm
                title={t('Edit external coaching assignment')}
                description={t(
                    'Update the coach, venue, approval status, and training schedule.',
                )}
                options={options}
                assignment={assignment}
            />
        </>
    );
}
