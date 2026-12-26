import { Head, setLayoutProps } from '@inertiajs/react';
import ExternalCoachingAssignmentController from '@/actions/App/Http/Controllers/ExternalCoachingAssignmentController';
import { AssignmentForm } from '@/components/external-coaching/assignment/form/assignment-form';
import type { AssignmentFormOptions } from '@/components/external-coaching/assignment/form/types';
import {
    ASSIGNMENT_FORM_ID,
    useAssignmentForm,
} from '@/components/external-coaching/assignment/form/use-assignment-form';
import Heading from '@/components/heading';
import { FormActionBar } from '@/components/shared/form-action-bar';
import { FormPage } from '@/components/shared/form-page';
import { useTranslation } from '@/hooks/use-translation';

export default function ExternalCoachingAssignmentsCreate(
    options: AssignmentFormOptions,
) {
    const { t } = useTranslation();
    const form = useAssignmentForm();

    setLayoutProps({
        breadcrumbs: [
            {
                title: t('External coaching assignments'),
                href: ExternalCoachingAssignmentController.index.url(),
            },
            { title: t('Create external coaching assignment') },
        ],
    });

    return (
        <>
            <Head title={t('Create external coaching assignment')} />
            <h1 className="sr-only">
                {t('Create external coaching assignment')}
            </h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={t('Create external coaching assignment')}
                    description={t(
                        'Assign an active member to an external coach, venue, sport, and approved schedule.',
                    )}
                />
                <AssignmentForm form={form} options={options} />
                <FormActionBar
                    formId={ASSIGNMENT_FORM_ID}
                    title={
                        form.member?.full_name ??
                        t('Create external coaching assignment')
                    }
                    note={t(
                        'Attendance can be recorded once the assignment is active.',
                    )}
                    submitLabel={t('Save')}
                    isSaving={form.processing}
                    cancelUrl={ExternalCoachingAssignmentController.index.url()}
                />
            </FormPage>
        </>
    );
}
