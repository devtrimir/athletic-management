import { Dumbbell, IdCard } from 'lucide-react';
import { FormCard } from '@/components/shared/form-card';
import { FormGrid } from '@/components/shared/form-grid';
import { useTranslation } from '@/hooks/use-translation';
import { DocumentsCard } from './documents-card';
import { ContactFields, IdentityFields } from './personal-fields';
import { PhotoField } from './photo-field';
import { ServiceFields } from './service-fields';
import { TrainingFields } from './training-fields';
import type { EditableExternalCoach, ExternalCoachFormOptions } from './types';
import { EXTERNAL_COACH_FORM_ID } from './use-external-coach-form';
import type { ExternalCoachFormState } from './use-external-coach-form';

/** The form shared by the new and edit pages. A FormActionBar on the page saves it. */
export function ExternalCoachForm({
    form,
    options,
    coach,
}: {
    form: ExternalCoachFormState;
    options: ExternalCoachFormOptions;
    /** Left out when adding a new one. */
    coach?: EditableExternalCoach;
}) {
    const { t } = useTranslation();

    return (
        <form
            id={EXTERNAL_COACH_FORM_ID}
            onSubmit={form.submit}
            className="space-y-6"
        >
            <FormCard
                icon={IdCard}
                title={t('Coach profile')}
                description={t('Identity, login, experience, and status')}
                className="space-y-5"
            >
                <PhotoField form={form} savedPath={coach?.photo_path ?? null} />
                <FormGrid>
                    <IdentityFields form={form} />
                    <ContactFields
                        form={form}
                        districts={options.districts}
                        isNew={coach === undefined}
                    />
                    <ServiceFields
                        form={form}
                        statuses={options.statuses}
                        savedStatus={coach?.status}
                    />
                </FormGrid>
            </FormCard>

            <FormCard
                icon={Dumbbell}
                title={t('Sports & training venues')}
                description={t(
                    'Sports this coach trains and where they train.',
                )}
            >
                <FormGrid>
                    <TrainingFields form={form} options={options} />
                </FormGrid>
            </FormCard>

            <DocumentsCard form={form} coach={coach} />
        </form>
    );
}
