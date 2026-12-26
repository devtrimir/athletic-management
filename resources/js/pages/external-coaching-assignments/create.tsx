import { Head } from '@inertiajs/react';
import { AssignmentForm } from '@/components/external-coaching/assignment/form/assignment-form';
import type { AssignmentFormOptions } from '@/components/external-coaching/assignment/form/types';
import { useTranslation } from '@/hooks/use-translation';

export default function ExternalCoachingAssignmentsCreate(
    options: AssignmentFormOptions,
) {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('Create external coaching assignment')} />
            <AssignmentForm
                title={t('Create external coaching assignment')}
                description={t(
                    'Assign an active member to an external coach, venue, sport, and approved schedule.',
                )}
                options={options}
            />
        </>
    );
}
