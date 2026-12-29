import type { InertiaFormProps } from '@inertiajs/react';
import { BriefcaseBusiness, IdCard } from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';
import { FormCard } from '@/components/shared/form-card';
import { FormGrid } from '@/components/shared/form-grid';
import { useTranslation } from '@/hooks/use-translation';
import { COACH_FORM_ID } from './form-data';
import { ContactFields, IdentityFields } from './personal-fields';
import { CoachingFields, ServiceFields } from './service-fields';
import type { CoachFormData, CoachFormOptions } from './types';

export type CoachFormState = InertiaFormProps<CoachFormData>;

/** The form shared by the new coach and edit coach pages. A FormActionBar on the page saves it. */
export function CoachForm({
    form,
    options,
    isLinkedToPlayer,
    pnoNotice,
    onSave,
}: {
    form: CoachFormState;
    options: CoachFormOptions;
    /** A linked coach takes the PNO from the player, so it cannot be typed. */
    isLinkedToPlayer: boolean;
    /** Shown below the row with the PNO, for example when another person already has it. */
    pnoNotice: ReactNode;
    onSave: () => void;
}) {
    const { t } = useTranslation();

    function submit(event: FormEvent): void {
        event.preventDefault();
        onSave();
    }

    return (
        <form id={COACH_FORM_ID} onSubmit={submit} className="space-y-6">
            <FormCard
                icon={IdCard}
                title={t('Personal information')}
                description={t('Identity, contact and home address')}
            >
                <FormGrid>
                    <IdentityFields form={form} options={options} />
                    <ContactFields form={form} options={options} />
                </FormGrid>
            </FormCard>

            <FormCard
                icon={BriefcaseBusiness}
                title={t('Service information')}
                description={t('PNO, rank, posting and status')}
            >
                <FormGrid>
                    <ServiceFields
                        form={form}
                        options={options}
                        isLinkedToPlayer={isLinkedToPlayer}
                        pnoNotice={pnoNotice}
                    />
                    <CoachingFields form={form} options={options} />
                </FormGrid>
            </FormCard>
        </form>
    );
}
