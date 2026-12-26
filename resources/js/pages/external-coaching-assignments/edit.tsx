import { Head, setLayoutProps } from '@inertiajs/react';
import ExternalCoachingAssignmentController from '@/actions/App/Http/Controllers/ExternalCoachingAssignmentController';
import { AssignmentForm } from '@/components/external-coaching/assignment/form/assignment-form';
import type {
    AssignmentFormOptions,
    EditableAssignment,
} from '@/components/external-coaching/assignment/form/types';
import {
    ASSIGNMENT_FORM_ID,
    useAssignmentForm,
} from '@/components/external-coaching/assignment/form/use-assignment-form';
import Heading from '@/components/heading';
import { FormActionBar } from '@/components/shared/form-action-bar';
import { FormPage } from '@/components/shared/form-page';
import { useTranslation } from '@/hooks/use-translation';

export default function ExternalCoachingAssignmentsEdit({
    assignment,
    ...options
}: AssignmentFormOptions & { assignment: EditableAssignment }) {
    const { t } = useTranslation();
    const form = useAssignmentForm(assignment);

    setLayoutProps({
        breadcrumbs: [
            {
                title: t('External coaching assignments'),
                href: ExternalCoachingAssignmentController.index.url(),
            },
            { title: t('Edit external coaching assignment') },
        ],
    });

    return (
        <>
            <Head title={t('Edit external coaching assignment')} />
            <h1 className="sr-only">
                {t('Edit external coaching assignment')}
            </h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={t('Edit external coaching assignment')}
                    description={t(
                        'Update the coach, venue, approval status, and training schedule.',
                    )}
                />
                <AssignmentForm
                    form={form}
                    options={options}
                    assignment={assignment}
                />
                <FormActionBar
                    formId={ASSIGNMENT_FORM_ID}
                    title={
                        form.member?.full_name ??
                        t('Edit external coaching assignment')
                    }
                    note={t(
                        'Saves the schedule, status and permission document together.',
                    )}
                    submitLabel={t('Save')}
                    isSaving={form.processing}
                    cancelUrl={ExternalCoachingAssignmentController.show.url(
                        assignment.id,
                    )}
                />
            </FormPage>
        </>
    );
}
