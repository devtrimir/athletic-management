import { BriefcaseBusiness, IdCard } from 'lucide-react';
import { FormCard } from '@/components/shared/form-card';
import { FormGrid } from '@/components/shared/form-grid';
import { useTranslation } from '@/hooks/use-translation';
import { ContactFields, IdentityFields } from './personal-fields';
import { ServiceFields, StatusFields } from './service-fields';
import { INCHARGE_FORM_ID } from './use-incharge-form';
import type { InchargeFormState } from './use-incharge-form';

/** The form shared by the add and edit pages. A FormActionBar on the page saves it. */
export function InchargeForm({
    inchargeForm,
}: {
    inchargeForm: InchargeFormState;
}) {
    const { t } = useTranslation();

    return (
        <form
            id={INCHARGE_FORM_ID}
            onSubmit={inchargeForm.submit}
            className="space-y-6"
        >
            <FormCard
                icon={IdCard}
                title={t('Personal information')}
                description={t('Identity, contact and home address')}
            >
                <FormGrid>
                    <IdentityFields inchargeForm={inchargeForm} />
                    <ContactFields inchargeForm={inchargeForm} />
                </FormGrid>
            </FormCard>

            <FormCard
                icon={BriefcaseBusiness}
                title={t('Service information')}
                description={t('PNO, rank, posting and status')}
            >
                <FormGrid>
                    <ServiceFields inchargeForm={inchargeForm} />
                    <StatusFields inchargeForm={inchargeForm} />
                </FormGrid>
            </FormCard>
        </form>
    );
}
